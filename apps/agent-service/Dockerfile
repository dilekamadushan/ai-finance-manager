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
RUN npm ci --omit=dev --workspace=@spiich/agent-service
COPY packages/shared/src packages/shared/src
COPY packages/db/src packages/db/src
COPY packages/logger/src packages/logger/src
COPY packages/errors/src packages/errors/src
COPY packages/middleware/src packages/middleware/src
COPY packages/accounting-client/src packages/accounting-client/src
COPY apps/agent-service/src apps/agent-service/src
COPY apps/agent-service/db.config.ts apps/agent-service/
WORKDIR /repo/apps/agent-service
USER node
EXPOSE 4200
# Its own tables first (alerts); Mastra creates its memory tables itself on first use.
CMD ["sh", "-c", "npx drizzle-kit migrate --config db.config.ts && node src/server.ts"]
