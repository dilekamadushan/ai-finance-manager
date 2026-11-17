import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { parseReportSearchParams } from "../utils/parseReportSearchParams.ts";
import type { ReportSearchKey } from "../types.ts";

export const useReportSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = parseReportSearchParams(searchParams);

  const setSearchValues = useCallback(
    (values: Partial<Record<ReportSearchKey, string>>) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);

          Object.entries(values).forEach(([key, value]) => {
            if (value) next.set(key, value);
            else next.delete(key);
          });

          if (!("page" in values)) next.delete("page");

          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  return { search, setSearchValues };
};
