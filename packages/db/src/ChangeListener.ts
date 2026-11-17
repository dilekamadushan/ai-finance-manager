import pg from "pg";
import { LISTENER_RECONNECT_DELAY_MS } from "./constants.ts";
import type { ChangeHandler, ChangeListenerOptions } from "./types.ts";

/** One LISTEN connection per instance; forwards each user's change to that user's SSE connections on this instance. */
export class ChangeListener {
  private readonly options: ChangeListenerOptions;
  private readonly handlersByUser = new Map<string, Set<ChangeHandler>>();
  private client: pg.Client | null = null;
  private hasConnected = false;
  private isReconnecting = false;
  private isClosed = false;

  constructor(options: ChangeListenerOptions) {
    this.options = options;
  }

  start() {
    return this.connect();
  }

  subscribe(userId: string, onChange: ChangeHandler) {
    const handlers = this.handlersByUser.get(userId) ?? new Set<ChangeHandler>();

    handlers.add(onChange);
    this.handlersByUser.set(userId, handlers);
  }

  unsubscribe(userId: string, onChange: ChangeHandler) {
    const handlers = this.handlersByUser.get(userId);

    handlers?.delete(onChange);

    if (handlers?.size === 0) this.handlersByUser.delete(userId);
  }

  async close() {
    this.isClosed = true;

    await this.client?.end();
  }

  private async connect() {
    const { connectionString, applicationName, channel, logger } = this.options;
    const client = new pg.Client({ connectionString, application_name: applicationName });

    client.on("notification", (notification) => this.notifyUser(notification.payload));
    client.on("error", (error) => this.reconnectLater(error));

    try {
      await client.connect();
      await client.query(`LISTEN ${client.escapeIdentifier(channel)}`);
    } catch (error) {
      this.reconnectLater(error);

      return;
    }

    this.client = client;

    // Changes made while the connection was down were missed, so every subscriber refreshes once.
    if (this.hasConnected) this.notifyEveryone();

    this.hasConnected = true;
    logger.info({ channel }, "listening for changes");
  }

  private reconnectLater(error: unknown) {
    if (this.isClosed || this.isReconnecting) return;

    this.isReconnecting = true;

    this.options.logger.warn({ err: error, channel: this.options.channel }, "change listener lost its connection");

    void this.client?.end().catch(() => undefined);
    this.client = null;

    setTimeout(() => {
      this.isReconnecting = false;
      void this.connect();
    }, LISTENER_RECONNECT_DELAY_MS);
  }

  private notifyUser(userId: string | undefined) {
    if (!userId) return;

    this.handlersByUser.get(userId)?.forEach((onChange) => onChange());
  }

  private notifyEveryone() {
    this.handlersByUser.forEach((handlers) => handlers.forEach((onChange) => onChange()));
  }
}
