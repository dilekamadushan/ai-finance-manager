import { formatTimeAgo } from "@/lib/dates/formatTimeAgo.ts";
import type { LastCheckedProps } from "../types.ts";

export const LastChecked = ({ lastCheckedAt, lastCheckFailed }: LastCheckedProps) => (
  <div className="flex flex-col gap-1 text-xs text-text-muted">
    <p>
      {lastCheckedAt ? `Checked ${formatTimeAgo(lastCheckedAt)}` : "Not checked yet"}. AI checks the last 30 days every
      night.
    </p>
    {lastCheckFailed ? (
      <p role="status" className="text-danger">
        The last check didn&apos;t finish. Try Check now again.
      </p>
    ) : null}
  </div>
);
