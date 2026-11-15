import { createServer } from "node:net";
import type { AddressInfo } from "node:net";

/** An MCP URL on a port nothing listens on, for "accounting-mcp is down". */
export const findClosedPortUrl = async () => {
  const server = createServer();

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

  const { port } = server.address() as AddressInfo;

  await new Promise((resolve) => server.close(resolve));

  return `http://127.0.0.1:${port}/mcp`;
};
