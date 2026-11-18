/** Reads `sub` from a JWT payload. The signature is not checked; add verification when real login exists. */
export const decodeTokenSubject = (token: string) => {
  const [, payload] = token.split(".");

  if (!payload) return null;

  try {
    const { sub } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { sub?: unknown };

    return typeof sub === "string" && sub.length > 0 ? sub : null;
  } catch {
    return null;
  }
};
