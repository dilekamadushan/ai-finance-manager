import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { Link } from "react-router";
import { anomalyQueries } from "@/api/anomalies/index.ts";
import { buttonVariants } from "@/components/ui/buttonVariants.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { ALERTS_PATH, MAX_BELL_COUNT } from "../constants.ts";

/** The top bar's bell: open alerts are worth noticing from anywhere, so it shows their count and opens the Alerts page. */
export const AlertsBell = () => {
  const { data: anomalyList } = useQuery(anomalyQueries.list("open"));
  const openCount = anomalyList?.items.length ?? 0;
  const countText = openCount > MAX_BELL_COUNT ? `${MAX_BELL_COUNT}+` : String(openCount);

  return (
    <Link
      to={ALERTS_PATH}
      aria-label={openCount > 0 ? `Alerts, ${openCount} open` : "Alerts"}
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
    </Link>
  );
};
