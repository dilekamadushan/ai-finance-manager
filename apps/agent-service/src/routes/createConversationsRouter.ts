import { RequestContext } from "@mastra/core/request-context";
import { getCorrelationId } from "@spiich/logger";
import { openSseStream, parseRequest, sendSseEvent } from "@spiich/middleware";
import {
  accountCorrectionRequestSchema,
  type ConversationType,
  createConversationRequestSchema,
  HTTP_STATUS,
  listConversationsQuerySchema,
  messageFeedbackRequestSchema,
  sendMessageRequestSchema,
} from "@spiich/shared";
import { type Request, Router } from "express";
import { z } from "zod";
import { runAgentReply } from "../agents/accounting/reply/runAgentReply.ts";
import {
  createConversation,
  findConversation,
  listConversationMessages,
  listConversations,
  setTitleFromFirstMessage,
} from "../services/conversationsService.ts";
import { handleReplyError } from "../errors/handleReplyError.ts";
import { recordAccountCorrection } from "../services/correctionsService.ts";
import { saveMessageFeedback } from "../services/messageFeedbackService.ts";
import { saveAnswerVerification } from "../services/answerVerificationsService.ts";
import { REQUEST_CONTEXT_KEYS } from "../agents/shared/tools/constants.ts";
import type { ConversationsDependencies } from "./types.ts";

const conversationParamsSchema = z.object({ conversationId: z.uuid() });

const messageParamsSchema = z.object({ conversationId: z.uuid(), messageId: z.uuid() });

// Carries the caller's token, id and correlation id into tool calls, and the conversation type that picks the prompt and tools
const buildRequestContext = (request: Request, conversationType: ConversationType) => {
  const context = new RequestContext();

  context.set(REQUEST_CONTEXT_KEYS.authorization, request.header("authorization") ?? "");
  context.set(REQUEST_CONTEXT_KEYS.correlationId, getCorrelationId() ?? "");
  context.set(REQUEST_CONTEXT_KEYS.conversationType, conversationType);
  context.set(REQUEST_CONTEXT_KEYS.userId, request.userId);

  return context;
};

export const createConversationsRouter = ({
  accountingAgentRuntime,
  dbClient,
  limits,
  logger,
}: ConversationsDependencies) => {
  const router = Router();
  const { memory } = accountingAgentRuntime;

  router.post("/", async (request, response) => {
    const { type } = parseRequest(createConversationRequestSchema, request.body ?? {});
    const userId = request.userId;
    const conversation = await createConversation({ memory, userId, conversationType: type });

    logger.info({ conversationId: conversation.id, conversationType: type }, "conversation started");
    response.status(HTTP_STATUS.created).json(conversation);
  });

  router.get("/", async (request, response) => {
    const { type } = parseRequest(listConversationsQuerySchema, request.query);
    const userId = request.userId;
    const conversations = await listConversations({ memory, userId, conversationType: type });

    response.json(conversations);
  });

  router.get("/:conversationId/messages", async (request, response) => {
    const { conversationId } = parseRequest(conversationParamsSchema, request.params);
    const userId = request.userId;
    const messages = await listConversationMessages({ memory, dbClient, userId, conversationId });

    response.json(messages);
  });

  // Checks run before the stream opens
  router.post("/:conversationId/messages", async (request, response) => {
    const { conversationId } = parseRequest(conversationParamsSchema, request.params);

    const { text } = parseRequest(sendMessageRequestSchema, request.body);

    const userId = request.userId;
    const { conversationThread, conversation } = await findConversation({ memory, userId, conversationId });
    const clientDisconnected = new AbortController();

    // The user closed the page
    response.on("close", () => {
      if (!response.writableFinished) clientDisconnected.abort();
    });

    await setTitleFromFirstMessage({ memory, thread: conversationThread, text });
    openSseStream(response);

    try {
      const agentReplyResult = await runAgentReply({
        accountingAgentRuntime,
        reply: {
          conversationId,
          userId,
          text,
          requestContext: buildRequestContext(request, conversation.type),
          abortSignal: AbortSignal.any([clientDisconnected.signal, AbortSignal.timeout(limits.timeoutMs)]),
        },
        emit: (event) => sendSseEvent(response, event),
      });

      if (agentReplyResult.verification) {
        await saveAnswerVerification({
          dbClient,
          logger,
          userId,
          conversationId,
          messageId: agentReplyResult.messageId,
          verification: agentReplyResult.verification,
        });
      }

      sendSseEvent(response, { type: "done", end: agentReplyResult.end, messageId: agentReplyResult.messageId });
    } catch (error) {
      sendSseEvent(response, handleReplyError(error, { logger, conversationId }));
    }

    response.end();
  });

  // Posting an AI draft with other accounts teaches the AI the user's choice
  router.post("/:conversationId/corrections", async (request, response) => {
    const { conversationId } = parseRequest(conversationParamsSchema, request.params);
    const parsedCorrectionBody = parseRequest(accountCorrectionRequestSchema, request.body);
    const userId = request.userId;

    await recordAccountCorrection({ accountingAgentRuntime, userId, conversationId, correction: parsedCorrectionBody });

    response.status(HTTP_STATUS.noContent).end();
  });

  router.put("/:conversationId/messages/:messageId/feedback", async (request, response) => {
    const { conversationId, messageId } = parseRequest(messageParamsSchema, request.params);
    const parsedFeedbackBody = parseRequest(messageFeedbackRequestSchema, request.body);
    const userId = request.userId;
    const messageFeedback = await saveMessageFeedback({
      memory,
      dbClient,
      userId,
      conversationId,
      messageId,
      feedback: parsedFeedbackBody,
    });

    logger.info({ conversationId, messageId, rating: messageFeedback.rating }, "message feedback saved");
    response.json(messageFeedback);
  });

  return router;
};
