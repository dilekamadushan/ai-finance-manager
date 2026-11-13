/** A database failure that was already logged where it happened; the error handler answers 500 without logging again. */
export class DatabaseError extends Error {
  constructor(cause: unknown) {
    super("Database operation failed", { cause });
    this.name = "DatabaseError";
  }
}
