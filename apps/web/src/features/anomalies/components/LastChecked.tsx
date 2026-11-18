import { LoaderCircle } from "lucide-react";
import { formatTimeAgo } from "@/lib/dates/formatTimeAgo.ts";
import type { LastCheckedProps } from "../types.ts";

/** When the records were last checked, or that a check is running now; new alerts show up on their own. */
export const LastChecked = ({ lastCheckedAt, lastCheckFailed, isChecking }: LastCheckedProps) => (
  <div role="status" className="flex flex-col gap-1 text-xs text-text-muted">
    {isChecking ? (
      <p className="flex items-center gap-1.5 text-text">
        <LoaderCircle aria-hidden="true" className="size-3.5 shrink-0 motion-safe:animate-spin" />
        Checking the last 30 days. New alerts appear here when it&apos;s done.
      </p>
    ) : (
      <p>
        {lastCheckedAt ? `Checked ${formatTimeAgo(lastCheckedAt)}` : "Not checked yet"}. AI checks the last 30 days
        after each post and every night.
      </p>
    )}
    {lastCheckFailed ? <p className="text-danger">The last check didn&apos;t finish. Try Check now again.</p> : null}
  </div>
);
