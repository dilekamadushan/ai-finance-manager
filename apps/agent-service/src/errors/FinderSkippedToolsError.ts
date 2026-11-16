/** The anomalies finder answered without looking anything up, so its "nothing found" can't be trusted. */
export class FinderSkippedToolsError extends Error {
  constructor() {
    super("The anomalies finder answered without calling a tool");
    this.name = "FinderSkippedToolsError";
  }
}
