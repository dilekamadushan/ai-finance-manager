/** A searchParams string from the report params that are set; missing ones let the API use its defaults. */
export const buildReportQuery = (params: Record<string, string | number | undefined>) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") searchParams.set(key, String(value));
  });

  return searchParams.size > 0 ? `?${searchParams.toString()}` : "";
};
