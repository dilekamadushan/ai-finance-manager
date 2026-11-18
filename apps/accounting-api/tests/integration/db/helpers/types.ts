import type { TestContext } from "../../../helpers/types.ts";
import type { StoredLine } from "../../entries/helpers/types.ts";

/** An entry written with raw SQL in one transaction, the way the API posts: draft, lines, then posted. */
export type RawEntry = {
  context: TestContext;
  description: string;
  status: "draft" | "posted";
  lines: StoredLine[];
};
