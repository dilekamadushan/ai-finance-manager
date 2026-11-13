/** The text of a tool result's first content block ("" for results without content). */
export const readToolText = (result: object) => {
  const content = "content" in result ? (result.content as { type: string; text?: string }[]) : [];

  return content[0]?.text ?? "";
};
