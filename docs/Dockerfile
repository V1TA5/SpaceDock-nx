# ==========================================
# SPACEDOCK DOCUMENTATION
# Astro Starlight, TypeDoc, Sphinx and Scalar
# ==========================================

FROM node:26.14.0-alpine3.24 AS docs-site
WORKDIR /app/docs-site
COPY docs/docs-site/package.json docs/docs-site/package-lock.json ./
RUN npm ci
COPY docs/docs-site/ ./
RUN npm run build

FROM node:26.14.0-alpine3.24 AS frontend-docs
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build:docs

FROM node:26.14.0-alpine3.24 AS scalar
WORKDIR /app/scalar
RUN mkdir -p /app/scalar/dist && \
    cat > /app/scalar/dist/index.html << 'EOF'
<!DOCTYPE html>
<html>
<head><title>SpaceDock API</title></head>
<body>
  <div id="api-reference"></div>
  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.20.2/browser/standalone.min.js"></script>
  <script>Scalar.createApiReference(document.getElementById('api-reference'), { spec: { url: '/api/openapi.json' } });</script>
</body>
</html>
EOF

FROM python:3.12.16-slim-bookworm AS sphinx
WORKDIR /app/sphinx
RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential libpq-dev \
    && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir sphinx furo
COPY requirements-backend.txt /app/sphinx/requirements-backend.txt
COPY SpaceDock/ /tmp/spacedock/
COPY docs/spacedock_setup.py /tmp/spacedock/setup.py
COPY --from=frontend-docs /app/frontend/dist/docs /app/frontend/dist/docs
WORKDIR /tmp/spacedock
RUN pip install --no-cache-dir -r /app/sphinx/requirements-backend.txt \
    && pip install --no-cache-dir -e .
WORKDIR /app/sphinx
COPY docs/sphinx/ .
# docs/sphinx/config.ini and logging.ini are copied by COPY docs/sphinx/ above.
# Keep documentation imports isolated from developer/production config and services.
RUN PYROSCOPE_ENABLED=false sphinx-build -b html . _build/html

# ==========================================
# Runtime
# ==========================================
FROM nginx:1.30.8-alpine3.24 AS runtime
COPY --from=docs-site /app/docs-site/dist /usr/share/nginx/html
COPY --from=sphinx /app/sphinx/_build/html /usr/share/nginx/html/api-docs
COPY --from=frontend-docs /app/frontend/dist/docs /usr/share/nginx/html/typedoc
COPY --from=scalar /app/scalar/dist /usr/share/nginx/html/openapi
COPY docs/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8001
CMD ["nginx", "-g", "daemon off;"]
