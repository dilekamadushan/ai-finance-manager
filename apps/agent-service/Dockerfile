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
RUN npm ci --omit=dev --workspace=@spiich/agent-service
COPY packages/shared/src packages/shared/src
COPY packages/db/src packages/db/src
COPY packages/logger/src packages/logger/src
COPY packages/errors/src packages/errors/src
COPY packages/middleware/src packages/middleware/src
COPY apps/agent-service/src apps/agent-service/src
WORKDIR /repo/apps/agent-service
USER node
EXPOSE 4200
CMD ["node", "src/server.ts"]
