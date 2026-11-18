#!/bin/sh
# Runs every e2e suite against a throwaway copy of the whole stack, so tests never write into your own books.
# Its own Docker project, ports and empty database; removed afterwards, also when a test fails.
set -u

PROJECT=tally-e2e
export GATEWAY_PORT="${E2E_GATEWAY_PORT:-8090}"
export POSTGRES_PORT="${E2E_POSTGRES_PORT:-5443}"
export DEMO_LIST_DELAY_MS=0
# A check right after posting, so the anomaly test doesn't wait two minutes.
export ANOMALY_DETECTION_AFTER_POSTING_DELAY_MS=3000
export E2E_BASE_URL="http://localhost:${GATEWAY_PORT}"

# The real-model tests run only when a key is available (repo-root .env locally, a secret in CI).
if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

docker compose -p "$PROJECT" up -d --build --wait || {
  docker compose -p "$PROJECT" logs --no-color
  docker compose -p "$PROJECT" down --volumes
  exit 1
}

npm run test:e2e --workspaces --if-present
status=$?

if [ "$status" -ne 0 ]; then docker compose -p "$PROJECT" logs --no-color; fi

docker compose -p "$PROJECT" down --volumes
exit "$status"
