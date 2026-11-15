import type { AgentStreamEvent, Conversation, ConversationType } from "@spiich/shared";
import type { SendMessageOptions } from "./types.ts";

const JSON_HEADERS = { "content-type": "application/json" };

export const startConversation = async (
  baseUrl: string,
  headers: Record<string, string> = {},
  conversationType: ConversationType = "entry"
) => {
  const response = await fetch(`${baseUrl}/agent/conversations`, {
    method: "POST",
    headers: { ...JSON_HEADERS, ...headers },
    body: JSON.stringify({ type: conversationType }),
  });

  return (await response.json()) as Conversation;
};

export const listConversations = async (baseUrl: string, conversationType?: ConversationType) => {
  const query = conversationType ? `?type=${conversationType}` : "";
  const response = await fetch(`${baseUrl}/agent/conversations${query}`);

  return (await response.json()) as Conversation[];
};

export const listMessages = async (baseUrl: string, conversationId: string, headers: Record<string, string> = {}) =>
  fetch(`${baseUrl}/agent/conversations/${conversationId}/messages`, { headers });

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
