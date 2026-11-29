# SpaceDock Configuration

Single `.env` file at project root is source of truth for all settings.

## Quick Start

```bash
# Copy example and edit values
cp .env.example .env
nano .env

# Build and start
docker compose up -d --build
```

## Configuration Flow

```
.env (project root)
    ↓
docker compose build --build-args (read from .env)
    ↓
generate_config.py (runs at build time)
    ↓
config.ini (written to /opt/spacedock/config.ini in container)
```

## Build-Time vs Runtime Config

**Build-time (baked into image):** Static config that rarely changes
- Site settings (SITE_NAME, DOMAIN, PROTOCOL)
- CDN settings (CDN_DOMAIN, CDN_INTERNAL)
- SMTP settings (SMTP_HOST, SMTP_PORT, etc.)
- Analytics (GOOGLE_ANALYTICS_ID, etc.)
- Storage paths, secret keys, hooks

**Runtime (environment variables):** Config that differs between dev/prod
- CONNECTION_STRING (database)
- REDIS_CONNECTION
- Observability endpoints (OTEL, Pyroscope)

## Development

## Environment Variable Precedence

Docker compose uses this precedence for configuration values:

1. Shell environment variables (highest)
2. `.env` file values
3. Default values in docker-compose.yml (lowest)

### Example: Override at build time

```bash
# Override SITE_NAME without changing .env
SITE_NAME="My Custom Site" docker compose build backend

# Multiple overrides
SITE_NAME="Test Site" DOMAIN="test.example.com" SECRET_KEY="dev-secret" \
  docker compose build --no-cache backend
```

### Example: Production override

```bash
# Production uses different .env file
cp .env.prod .env
docker compose build --no-cache backend
docker compose up -d backend
```
For development, config is generated on the host from `.env`:

```bash
# Generate config.ini from .env
export $(grep -v '^#' .env | xargs)
python3 generate_config.py

# Restart backend to pick up changes
docker compose restart backend
```

The backend container mounts the host directory, so changes to `config.ini` on the host are immediately visible.

## Production

For production, config is baked into the Docker image at build time:

```bash
# Build with config from .env
docker compose build --no-cache backend

# Start
docker compose up -d backend
```

## Key Variables

| Variable | Description | Default |
|----------|-------------|---------|
| ENVIRONMENT | dev or prod | dev |
| SITE_NAME | Site display name | Spacedock.Info |
| DOMAIN | Base URL (without protocol) | localhost:5080 |
| PROTOCOL | http or https | http |
| API_URL | Backend API path (nginx proxied) | /api |
| FRONTEND_URL | Frontend URL (what browser sees) | localhost:5080 |
| CDN_DOMAIN | CDN/public URL | localhost:5080 |
| SECRET_KEY | Flask secret key | hello world |
| CONNECTION_STRING | PostgreSQL connection string | postgresql://postgres:spacedock-dev-password@db:5432/spacedock |
| REDIS_CONNECTION | Redis connection string | redis://redis:6379/0 |

## Troubleshooting

**Config not updating after .env changes:**
```bash
# Regenerate config
export $(grep -v '^#' .env | xargs)
python3 generate_config.py
docker compose restart backend
```

**Build uses old config values:**
```bash
# Force rebuild without cache
docker compose build --no-cache backend
```