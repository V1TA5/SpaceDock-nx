# Backend application image. Application configuration is generated at container
# startup from runtime environment variables, never baked into the image.
FROM python:3.12.16-slim-bookworm AS backend-dev
ENV PYTHONUNBUFFERED=1
RUN apt-get update \
    && apt-get install -y --no-install-recommends aria2 \
    && rm -rf /var/lib/apt/lists/*
ARG SPACEDOCK_UID=10001
ARG SPACEDOCK_GID=10001
RUN groupadd --gid "${SPACEDOCK_GID}" spacedock \
    && useradd --uid "${SPACEDOCK_UID}" --gid spacedock \
        --home-dir /opt/spacedock --create-home --shell /bin/bash spacedock
WORKDIR /opt/spacedock

COPY requirements-backend.txt ./
RUN pip3 install --no-cache-dir -r requirements-backend.txt
COPY . ./
# Install the entrypoint directly from the build context. Keeping this as an
# explicit COPY makes a missing/excluded script fail at the COPY step rather
# than later during an opaque install command.
COPY docker-entrypoint.sh /usr/local/bin/spacedock-entrypoint
RUN pip3 install --no-cache-dir -v . \
    && chmod 0755 /usr/local/bin/spacedock-entrypoint \
    && chown -R spacedock:spacedock /opt/spacedock

ENTRYPOINT ["/usr/local/bin/spacedock-entrypoint"]

FROM backend-dev AS celery
COPY requirements-celery.txt ./
RUN pip3 install --no-cache-dir -r requirements-celery.txt

FROM backend-dev AS backend-prod
COPY requirements-prod.txt ./
RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential \
    && pip3 install --no-cache-dir -r requirements-prod.txt \
    && apt-get purge -y --auto-remove build-essential \
    && rm -rf /var/lib/apt/lists/*
