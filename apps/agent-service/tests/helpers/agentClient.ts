import type { AgentStreamEvent, Conversation } from "@spiich/shared";
import type { SendMessageOptions } from "./types.ts";

const JSON_HEADERS = { "content-type": "application/json" };

export const startConversation = async (baseUrl: string, headers: Record<string, string> = {}) => {
  const response = await fetch(`${baseUrl}/agent/conversations`, {
    method: "POST",
    headers: { ...JSON_HEADERS, ...headers },
    body: JSON.stringify({ kind: "entry" }),
  });

  return (await response.json()) as Conversation;
};

/** Sends one message and collects the whole streamed reply as events. */
export const sendMessage = async ({ baseUrl, conversationId, text, headers = {} }: SendMessageOptions) => {
  const response = await fetch(`${baseUrl}/agent/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { ...JSON_HEADERS, ...headers },
    body: JSON.stringify({ text }),
  });
  const body = await response.text();
  const events = body
    .split("\n\n")
    .map((block) => block.split("\n").find((line) => line.startsWith("data: ")))
    .filter((line): line is string => Boolean(line))
    .map((line) => JSON.parse(line.slice("data: ".length)) as AgentStreamEvent);

  return { response, body, events };
};
