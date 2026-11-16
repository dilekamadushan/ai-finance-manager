# Build context is the repo root (npm workspaces need the root lockfile). Node runs the TypeScript directly.
FROM node:24-alpine
WORKDIR /repo
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/accounting-api/package.json apps/accounting-api/
COPY apps/accounting-mcp/package.json apps/accounting-mcp/
COPY apps/agent-service/package.json apps/agent-service/
COPY packages/shared/package.json packages/shared/
COPY packages/db/package.json packages/db/
COPY packages/logger/package.json packages/logger/
COPY packages/errors/package.json packages/errors/
COPY packages/middleware/package.json packages/middleware/
COPY packages/accounting-client/package.json packages/accounting-client/
RUN npm ci --omit=dev --workspace=@spiich/accounting-mcp
COPY packages/shared/src packages/shared/src
COPY packages/logger/src packages/logger/src
COPY packages/errors/src packages/errors/src
COPY packages/middleware/src packages/middleware/src
COPY packages/accounting-client/src packages/accounting-client/src
COPY apps/accounting-mcp/src apps/accounting-mcp/src
WORKDIR /repo/apps/accounting-mcp
USER node
EXPOSE 4100
CMD ["node", "src/server.ts"]
