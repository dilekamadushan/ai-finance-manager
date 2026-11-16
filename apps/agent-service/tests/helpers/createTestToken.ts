const encodeSegment = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

/** An unsigned token for a test user; the services only decode `sub`. */
export const createTestToken = (userId: string) =>
  `${encodeSegment({ alg: "none" })}.${encodeSegment({ sub: userId })}.`;
