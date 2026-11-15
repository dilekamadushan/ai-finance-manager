import { RequestContext } from "@mastra/core/request-context";
import { parseRequest } from "@spiich/errors";
import { getCorrelationId } from "@spiich/logger";
import { getCurrentUserId } from "@spiich/middleware";
import { createConversationRequestSchema, HTTP_STATUS, sendMessageRequestSchema } from "@spiich/shared";
import { type Request, Router } from "express";
import { z } from "zod";
import { runAgentReply } from "../agent/reply/runAgentReply.ts";
import {
  createConversation,
  findConversation,
  setTitleFromFirstMessage,
} from "../conversations/conversationsService.ts";
import { openSseStream, sendSseEvent } from "../http/openSseStream.ts";
import { handleReplyError } from "../errors/handleReplyError.ts";
import { REQUEST_CONTEXT_KEYS } from "../agent/tools/constants.ts";
import type { ConversationsDependencies } from "./types.ts";

const conversationParamsSchema = z.object({ conversationId: z.uuid() });

// Carries the caller's token and correlation id into tool calls
const buildRequestContext = (request: Request) => {
  const context = new RequestContext();

  context.set(REQUEST_CONTEXT_KEYS.authorization, request.header("authorization") ?? "");
  context.set(REQUEST_CONTEXT_KEYS.correlationId, getCorrelationId() ?? "");

  return context;
};

export const createConversationsRouter = ({ agentRuntime, limits, logger }: ConversationsDependencies) => {
  const router = Router();
  const { memory } = agentRuntime;

  router.post("/", async (request, response) => {
    const { kind } = parseRequest(createConversationRequestSchema, request.body ?? {});
    const conversation = await createConversation({ memory, userId: getCurrentUserId(request), kind });

    logger.info({ conversationId: conversation.id, kind }, "conversation started");
    response.status(HTTP_STATUS.created).json(conversation);
  });

  // Checks run before the stream opens
  router.post("/:conversationId/messages", async (request, response) => {
    const { conversationId } = parseRequest(conversationParamsSchema, request.params);

    const { text } = parseRequest(sendMessageRequestSchema, request.body);

    const userId = getCurrentUserId(request);
    const conversationThread = await findConversation({ memory, userId, conversationId });
    const clientDisconnected = new AbortController();

    // The user closed the page
    response.on("close", () => {
      if (!response.writableFinished) clientDisconnected.abort();
    });

    await setTitleFromFirstMessage({ memory, thread: conversationThread, text });
    openSseStream(response);

    try {
      const agentReplyEnd = await runAgentReply({
        agentRuntime,
        reply: {
          conversationId,
          userId,
          text,
          requestContext: buildRequestContext(request),
          abortSignal: AbortSignal.any([clientDisconnected.signal, AbortSignal.timeout(limits.timeoutMs)]),
        },
        emit: (event) => sendSseEvent(response, event),
      });

      sendSseEvent(response, { type: "done", end: agentReplyEnd });
    } catch (error) {
      sendSseEvent(response, handleReplyError(error, { logger, conversationId }));
    }

    response.end();
  });

  return router;
};
