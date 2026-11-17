import { Link } from "react-router";
import { AiIcon } from "@/components/common/AiIcon.tsx";
import { buildChatQuestionPath } from "@/features/agent-chat/index.ts";
import type { AskAboutReportProps } from "../../types.ts";
import { AsideCard } from "./AsideCard.tsx";

/** Suggested questions; each opens Ask AI with the question filled in, ready to send. */
export const AskAboutReport = ({ questions }: AskAboutReportProps) => (
  <AsideCard title="Ask about this report" icon={<AiIcon className="text-accent-text" />}>
    <ul className="flex flex-col gap-2">
      {questions.map((question) => (
        <li key={question}>
          <Link
            to={buildChatQuestionPath(question)}
            className="text-info-text hover:underline hover:underline-offset-2"
          >
            {question}
          </Link>
        </li>
      ))}
    </ul>
  </AsideCard>
);
