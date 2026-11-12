# Build context is the repo root (npm workspaces need the root lockfile).
FROM node:24-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/accounting-api/package.json apps/accounting-api/
COPY apps/ledger-mcp/package.json apps/ledger-mcp/
COPY apps/agent-service/package.json apps/agent-service/
COPY packages/shared/package.json packages/shared/
RUN npm ci
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build -w @spiich/web

FROM caddy:2-alpine
COPY apps/web/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/web/dist /srv
