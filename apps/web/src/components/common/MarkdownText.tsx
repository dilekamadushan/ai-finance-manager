import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { MarkdownTextProps } from "./types.ts";

// Small, chat-sized styles for what the AI writes: paragraphs, lists, emphasis, links and simple tables.
const MARKDOWN_COMPONENTS: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 list-disc pl-5 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal pl-5 last:mb-0">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} className="underline underline-offset-2">
      {children}
    </a>
  ),
  table: ({ children }) => <table className="mb-2 w-full border-collapse text-xs last:mb-0">{children}</table>,
  th: ({ children }) => <th className="border-b border-border px-2 py-1 text-left font-medium">{children}</th>,
  td: ({ children }) => <td className="border-b border-border px-2 py-1">{children}</td>,
};

/** Renders the AI's Markdown answer; raw HTML in it is never rendered. */
export const MarkdownText = ({ text }: MarkdownTextProps) => (
  <Markdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
    {text}
  </Markdown>
);
