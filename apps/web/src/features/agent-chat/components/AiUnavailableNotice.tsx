import type { AiUnavailableNoticeProps } from "../types.ts";

/** Shown when agent-service can't be reached; `action` offers a way to carry on without it. */
export const AiUnavailableNotice = ({ action }: AiUnavailableNoticeProps) => (
  <div role="alert" className="flex flex-col gap-2 rounded-lg bg-accent-soft p-3 text-sm text-accent-text">
    <p>
      <b>AI is unavailable right now.</b> {action ? "You can fill in the form yourself." : "Try again in a moment."}
    </p>
    {action}
  </div>
);
