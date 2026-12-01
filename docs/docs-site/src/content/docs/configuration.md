---
title: "Configuration Reference"
description: "Complete reference of all SpaceDock environment variables."
---

# Configuration Reference

This document lists all environment variables used by SpaceDock.

## Core Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `ENVIRONMENT` | `dev` | Environment (dev/prod) |
| `SITE_NAME` | `Spacedock.Info` | Site name shown in header |
| `CAPTION` | `A community modding site...` | Site tagline |
| `DOMAIN` | `localhost:5080` | Public domain |
| `PROTOCOL` | `http` | Protocol for URLs (http/https) |
| `SECRET_KEY` | `hello world` | Flask secret key |

## Database Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `POSTGRES_PASSWORD` | `spacedock-dev-password` | PostgreSQL password |
| `CONNECTION_STRING` | `postgresql://postgres:spacedock-dev-password@db:5432/spacedock` | Database connection string |
| `SQLALCHEMY_WARN_20` | `1` | SQLAlchemy warnings |

## Redis Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `REDIS_CONNECTION` | `redis://redis:6379/0` | Redis connection string |

## Frontend Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `FRONTEND_URL` | `localhost:5080` | Frontend URL |
| `API_URL` | `localhost:9998` | Backend API URL |
| `CDN_DOMAIN` | (empty) | CDN domain for assets |
| `CDN_INTERNAL` | (empty) | Internal CDN domain |
| `USE_X_ACCEL` | `false` | Use X-Accel-Redirect |

## SMTP Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `SMTP_HOST` | (empty) | SMTP server |
| `SMTP_PORT` | (empty) | SMTP port |
| `SMTP_USER` | (empty) | SMTP username |
| `SMTP_PASSWORD` | (empty) | SMTP password |
| `SMTP_TLS` | `false` | Use TLS |
| `SUPPORT_MAIL` | `support@spacedock.info` | Support email |
| `ACTIVATION_MAIL` | (empty) | Email activation sender |
| `ERROR_TO` | (empty) | Error notification email |
| `ERROR_FROM` | (empty) | Error notification sender |

## File Storage Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `STORAGE` | `/opt/spacedock/storage` | File storage path |
| `THUMBNAIL_SIZE` | `320x195` | Thumbnail dimensions |
| `THUMBNAIL_QUALITY` | `80` | Thumbnail quality |
| `PROFILE_DIR` | (empty) | User profile images directory |

## ClamAV Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `CLAMAV_HOST` | (empty) | ClamAV server host |
| `CLAMAV_PORT` | (empty) | ClamAV server port |
| `CLAMAV_QUARANTINE_FOLDER` | (empty) | Quarantine folder path |

## Git Integration

| Variable | Default | Description |
|----------|---------|-------------|
| `HOOK_SECRET` | (empty) | GitHub webhook secret |
| `HOOK_REPOSITORY` | `KSP-SpaceDock/SpaceDock` | GitHub repository |
| `HOOK_BRANCH` | `master` | GitHub branch |
| `RESTART_COMMAND` | `systemd-restart.sh` | Restart command |
| `SOURCE_CODE` | `https://github.com/KSP-SpaceDock/SpaceDock` | Source code URL |

## Analytics Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `GOOGLE_ANALYTICS_ID` | (empty) | Google Analytics ID |
| `GOOGLE_ANALYTICS_DOMAIN` | (empty) | Google Analytics domain |
| `DISQUS_ID` | (empty) | Disqus shortname |
| `PROJECT_WONDERFUL_ID` | (empty) | Project Wonderful ID |
| `MATOMO_ENABLE` | `false` | Enable Matomo analytics |
| `MATOMO_DOMAIN` | (empty) | Matomo domain |
| `MATOMO_SITE_ID` | (empty) | Matomo site ID |
| `MATOMO_COOKIES` | `true` | Use cookies for Matomo |

## User Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `REGISTRATION` | `true` | Enable user registration |
| `DONATION_LINK` | (empty) | Donation link |
| `DONATION_HEADER_LINK` | `false` | Show donation in header |
| `KSP_GAME_ID` | (empty) | KSP game ID |
| `KSP2_GAME_ID` | (empty) | KSP2 game ID |
| `SUPPORT_CHANNELS` | `{"Discord":"https://discord.gg/htPQYqC"}` | Support channels |

## Observability Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PYROSCOPE_SERVER_ADDRESS` | `http://pyroscope:4040` | Pyroscope server address |
| `PYROSCOPE_APP_NAME` | `spacedock.backend` | Pyroscope app name |
| `PYROSCOPE_ENABLED` | `true` | Enable Pyroscope |
| `OTEL_SERVICE_NAME` | `spacedock-api` | OpenTelemetry service name |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://alloy:4318` | OpenTelemetry endpoint |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/protobuf` | OpenTelemetry protocol |

## Performance Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PROFILE_THRESHOLD_MS` | (empty) | Profile threshold (ms) |
| `REQUESTS_PER_PROFILE` | (empty) | Requests per profile |