# ==========================================
# SPACEDOCK DOCUMENTATION
# Astro Starlight docs site
# ==========================================

FROM node:22-alpine AS build

WORKDIR /app/docs-site

# Install dependencies
COPY docs/docs-site/package.json ./
RUN npm install

# Build Starlight docs site
COPY docs/docs-site/ .
RUN npm run build


# Create static Scalar API reference page
FROM node:22-alpine AS scalar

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

# Build Sphinx Python docs
FROM python:3.12-slim AS sphinx

WORKDIR /app/sphinx

# Install system dependencies for node/npm
RUN apt-get update && apt-get install -y nodejs npm

# Install Python docs tools
RUN pip install sphinx furo

# Copy frontend source and install dependencies
COPY frontend/ /app/frontend
WORKDIR /app/frontend
RUN npm install && npm run build:docs

# Copy backend and install as package for Sphinx autodoc
COPY requirements-backend.txt /app/sphinx/requirements-backend.txt
COPY SpaceDock/ /tmp/spacedock/
COPY docs/spacedock_setup.py /tmp/spacedock/setup.py
COPY docs/logging.ini /tmp/spacedock/logging.ini
WORKDIR /tmp/spacedock
RUN pip install -r /app/sphinx/requirements-backend.txt && pip install -e .

# Build Sphinx docs
WORKDIR /app/sphinx
COPY docs/sphinx/ .
RUN sphinx-build -b html . _build/html

# ==========================================
# Runtime
# ==========================================

FROM nginx:alpine AS runtime

# Copy Starlight docs
COPY --from=build /app/docs-site/dist /usr/share/nginx/html
# Copy Sphinx docs to /api-docs location
COPY --from=sphinx /app/sphinx/_build/html /usr/share/nginx/html/api-docs
# Copy TypeDoc frontend docs
COPY --from=sphinx /app/frontend/dist/docs /usr/share/nginx/html/typedoc
# Copy Scalar UI for OpenAPI spec
COPY --from=scalar /app/scalar/dist /usr/share/nginx/html/openapi
# Nginx config for docs
COPY docs/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8001

CMD ["nginx", "-g", "daemon off;"]
