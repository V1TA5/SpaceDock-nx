#!/bin/sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$ROOT_DIR"

if [ ! -f .env.prod ]; then
  echo "Missing .env.prod. Copy .env.prod.example and fill it in." >&2
  exit 1
fi

set -a
. ./.env.prod
set +a

: "${POSTGRES_IMAGE:?Set POSTGRES_IMAGE to the exact image matching PG_VERSION}"
: "${POSTGRES_USER:?Set POSTGRES_USER}"
: "${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD}"
: "${CONNECTION_STRING:?Set CONNECTION_STRING with URL-encoded credentials}"
: "${REDIS_PASSWORD:?Set REDIS_PASSWORD}"
: "${REDIS_CONNECTION:?Set REDIS_CONNECTION with URL-encoded credentials}"
: "${SPACEDOCK_STORAGE_PATH:?Set SPACEDOCK_STORAGE_PATH}"
: "${SPACEDOCK_BACKEND_IMAGE:?Set SPACEDOCK_BACKEND_IMAGE}"
: "${SPACEDOCK_CELERY_IMAGE:?Set SPACEDOCK_CELERY_IMAGE}"
: "${SPACEDOCK_FRONTEND_IMAGE:?Set SPACEDOCK_FRONTEND_IMAGE}"
: "${DOMAIN:?Set DOMAIN}"
: "${SUPPORT_MAIL:?Set SUPPORT_MAIL}"
: "${MATOMO_BASE_URL:?Set MATOMO_BASE_URL including /stats/}"
: "${SECRET_KEY:?Set SECRET_KEY}"
: "${MATOMO_DB_PASSWORD:?Set MATOMO_DB_PASSWORD}"
: "${MATOMO_DB_ROOT_PASSWORD:?Set MATOMO_DB_ROOT_PASSWORD}"

reject_example_value() {
  name=$1
  value=$2
  case "$value" in
    REPLACE_WITH_*|*URL_ENCODED_PASSWORD*|*registry.example.com*|*example.com*)
      echo "$name still contains an example/placeholder value. Edit .env.prod first." >&2
      exit 1
      ;;
  esac
}

reject_example_value SECRET_KEY "$SECRET_KEY"
reject_example_value POSTGRES_PASSWORD "$POSTGRES_PASSWORD"
reject_example_value REDIS_PASSWORD "$REDIS_PASSWORD"
reject_example_value CONNECTION_STRING "$CONNECTION_STRING"
reject_example_value REDIS_CONNECTION "$REDIS_CONNECTION"
reject_example_value SPACEDOCK_BACKEND_IMAGE "$SPACEDOCK_BACKEND_IMAGE"
reject_example_value SPACEDOCK_CELERY_IMAGE "$SPACEDOCK_CELERY_IMAGE"
reject_example_value SPACEDOCK_FRONTEND_IMAGE "$SPACEDOCK_FRONTEND_IMAGE"
reject_example_value DOMAIN "$DOMAIN"
reject_example_value SUPPORT_MAIL "$SUPPORT_MAIL"
reject_example_value MATOMO_BASE_URL "$MATOMO_BASE_URL"
reject_example_value POSTGRES_IMAGE "$POSTGRES_IMAGE"
reject_example_value MATOMO_DB_PASSWORD "$MATOMO_DB_PASSWORD"
reject_example_value MATOMO_DB_ROOT_PASSWORD "$MATOMO_DB_ROOT_PASSWORD"

if [ "${#SECRET_KEY}" -lt 32 ]; then
  echo "SECRET_KEY must be at least 32 characters in production." >&2
  exit 1
fi

# Require a versioned PostgreSQL image tag; floating tags are unsafe for data volumes.
require_pinned_image() {
  name=$1
  image=$2
  case "$image" in
    *@sha256:*) return ;;
  esac
  component=${image##*/}
  case "$component" in
    *:latest|*:*-latest|*:edge|*:stable|*:main|*:master)
      echo "$name must use a pinned version tag or sha256 digest: $image" >&2
      exit 1
      ;;
    *:*) ;;
    *)
      echo "$name must include an explicit version tag or sha256 digest: $image" >&2
      exit 1
      ;;
  esac
}

require_pinned_image POSTGRES_IMAGE "$POSTGRES_IMAGE"
require_pinned_image SPACEDOCK_BACKEND_IMAGE "$SPACEDOCK_BACKEND_IMAGE"
require_pinned_image SPACEDOCK_CELERY_IMAGE "$SPACEDOCK_CELERY_IMAGE"
require_pinned_image SPACEDOCK_FRONTEND_IMAGE "$SPACEDOCK_FRONTEND_IMAGE"

case "$SPACEDOCK_STORAGE_PATH" in
  /*) ;;
  *)
    echo "SPACEDOCK_STORAGE_PATH must be an absolute path shared by all Swarm nodes." >&2
    exit 1
    ;;
esac

STACK_NAME=${STACK_NAME:-spacedock}
TRAEFIK_NETWORK=${TRAEFIK_NETWORK:-traefik-public}

if ! docker info --format '{{.Swarm.LocalNodeState}}' | grep -q '^active$'; then
  echo "Docker Swarm is not active on this node. Initialize/join the Swarm first." >&2
  exit 1
fi

if [ ! -d "$SPACEDOCK_STORAGE_PATH" ]; then
  echo "Shared storage path does not exist: $SPACEDOCK_STORAGE_PATH" >&2
  exit 1
fi

if ! docker network inspect "$TRAEFIK_NETWORK" >/dev/null 2>&1; then
  echo "Missing external Traefik overlay network: $TRAEFIK_NETWORK" >&2
  echo "Create it or change TRAEFIK_NETWORK in .env.prod." >&2
  exit 1
fi

DATA_NODE_COUNT=$(docker node ls --filter node.label=spacedock-data=true --format '{{.ID}}' | wc -l | tr -d ' ')
if [ "$DATA_NODE_COUNT" -ne 1 ]; then
  echo "Expected exactly one Swarm node with label spacedock-data=true; found $DATA_NODE_COUNT." >&2
  echo "Label the node that owns the local PostgreSQL/Redis volumes:" >&2
  echo "  docker node update --label-add spacedock-data=true <manager-node>" >&2
  exit 1
fi

docker stack config --compose-file docker-compose-prod.yml >/dev/null
docker stack deploy --with-registry-auth --compose-file docker-compose-prod.yml "$STACK_NAME"
