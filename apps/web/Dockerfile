# Build context is the repo root (npm workspaces need the root lockfile).
FROM node:24-alpine AS build
WORKDIR /repo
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
RUN npm ci
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/web apps/web
# Demo delay for the transactions list, set by docker-compose (1000 locally, 0 in CI).
ARG VITE_DEMO_LIST_DELAY_MS=0
ENV VITE_DEMO_LIST_DELAY_MS=$VITE_DEMO_LIST_DELAY_MS
RUN npm run build -w @spiich/web

FROM caddy:2-alpine
COPY apps/web/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/web/dist /srv
