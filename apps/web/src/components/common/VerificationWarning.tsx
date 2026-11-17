import { TriangleAlert } from "lucide-react";
import type { VerificationWarningProps } from "./types.ts";

/** Under an AI answer: the claims the records don't back, with why, or that the answer couldn't be checked. */
export const VerificationWarning = ({ verification }: VerificationWarningProps) => {
  if (verification.status === "unchecked") {
    return (
      <p role="note" className="flex items-center gap-1.5 text-xs text-text-muted">
        <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />I couldn&apos;t double-check this answer against
        your records.
      </p>
    );
  }

  return (
    <section
      aria-label="Check this answer"
      className="flex flex-col gap-1.5 rounded-lg border border-danger bg-danger-soft px-3 py-2 text-xs"
    >
      <p className="flex items-center gap-1.5 font-semibold text-danger">
        <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
        Check this: I couldn&apos;t back it with your records
      </p>
      <ul className="flex list-disc flex-col gap-0.5 pl-6">
        {verification.claims.map((unbackedClaim) => (
          <li key={unbackedClaim.claim}>
            {unbackedClaim.claim} <span className="text-text-muted">({unbackedClaim.reason})</span>
          </li>
        ))}
      </ul>
    </section>
  );
};
