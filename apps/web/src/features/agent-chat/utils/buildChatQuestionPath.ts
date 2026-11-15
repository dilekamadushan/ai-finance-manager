import { CHAT_PATH, QUESTION_SEARCH_PARAM } from "../constants.ts";

/** Opens a new Ask AI chat with the question filled in; the user still presses Send. */
export const buildChatQuestionPath = (question: string) =>
  `${CHAT_PATH}?${new URLSearchParams({ [QUESTION_SEARCH_PARAM]: question })}`;
