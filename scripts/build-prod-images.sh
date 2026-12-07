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

: "${SPACEDOCK_BACKEND_IMAGE:?Set SPACEDOCK_BACKEND_IMAGE in .env.prod}"
: "${SPACEDOCK_CELERY_IMAGE:?Set SPACEDOCK_CELERY_IMAGE in .env.prod}"
: "${SPACEDOCK_FRONTEND_IMAGE:?Set SPACEDOCK_FRONTEND_IMAGE in .env.prod}"

for image in "$SPACEDOCK_BACKEND_IMAGE" "$SPACEDOCK_CELERY_IMAGE" "$SPACEDOCK_FRONTEND_IMAGE"; do
  case "$image" in
    *@sha256:*) continue ;;
  esac
  component=${image##*/}
  case "$component" in
    *:latest|*:*-latest|*:edge|*:stable|*:main|*:master)
      echo "Refusing floating image tag: $image" >&2
      exit 1
      ;;
    *:*) ;;
    *)
      echo "Image must have a pinned tag or sha256 digest: $image" >&2
      exit 1
      ;;
  esac
done

docker build --target backend-prod -t "$SPACEDOCK_BACKEND_IMAGE" .
docker build --target celery -t "$SPACEDOCK_CELERY_IMAGE" .
docker build \
  --build-arg "API_URL=${API_URL:-/api}" \
  --build-arg "FRONTEND_URL=${FRONTEND_URL:?Set FRONTEND_URL}" \
  -t "$SPACEDOCK_FRONTEND_IMAGE" \
  ./frontend

docker push "$SPACEDOCK_BACKEND_IMAGE"
docker push "$SPACEDOCK_CELERY_IMAGE"
docker push "$SPACEDOCK_FRONTEND_IMAGE"

printf '%s\n' "Images built and pushed:" "$SPACEDOCK_BACKEND_IMAGE" "$SPACEDOCK_CELERY_IMAGE" "$SPACEDOCK_FRONTEND_IMAGE"
