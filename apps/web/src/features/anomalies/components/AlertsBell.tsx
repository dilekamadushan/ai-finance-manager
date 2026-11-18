import { useQuery } from "@tanstack/react-query";
import { Bell, LoaderCircle } from "lucide-react";
import { Link } from "react-router";
import { anomalyQueries } from "@/api/anomalies/index.ts";
import { buttonVariants } from "@/components/primitives/buttonVariants.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { ALERTS_PATH, MAX_BELL_COUNT } from "../constants.ts";

/** The top bar's bell: the open alert count and a spinner while a check runs, opening the Alerts page. */
export const AlertsBell = () => {
  const { data: anomalyList } = useQuery(anomalyQueries.list("open"));
  const { data: detectionStatus } = useQuery(anomalyQueries.detectionStatus());

  const openCount = anomalyList?.items.length ?? 0;
  const countText = openCount > MAX_BELL_COUNT ? `${MAX_BELL_COUNT}+` : String(openCount);
  const isChecking = detectionStatus?.running === true;
  const checkingText = isChecking ? ", checking" : "";

  return (
    <Link
      to={ALERTS_PATH}
      aria-label={openCount > 0 ? `Alerts, ${openCount} open${checkingText}` : `Alerts${checkingText}`}
      className={mergeClassNames(buttonVariants({ variant: "secondary", size: "icon" }), "relative rounded-full")}
    >
      <Bell aria-hidden="true" className="size-5" />
      {openCount > 0 ? (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-fg"
        >
          {countText}
        </span>
      ) : null}
      {isChecking ? (
        <span
          aria-hidden="true"
          className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-surface"
        >
          <LoaderCircle className="size-4 text-accent-text motion-safe:animate-spin" />
        </span>
      ) : null}
    </Link>
  );
};
