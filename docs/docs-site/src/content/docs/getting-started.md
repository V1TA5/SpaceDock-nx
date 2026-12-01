---
title: "Getting Started"
description: "Quick start guide for SpaceDock development and deployment."
---

# Getting Started

This guide will help you set up and run SpaceDock.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (latest stable)
- [Docker Compose](https://docs.docker.com/compose/) (v2.x+)
- Git

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/KSP-SpaceDock/SpaceDock-nx.git
cd SpaceDock-nx
```

### 2. Configure environment

Copy the sample environment file:

```bash
cp .env.example .env
```

Edit `.env` with your desired settings. Key variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `SITE_NAME` | `Spacedock.Info` | Site name shown in header |
| `CAPTION` | `A community modding site...` | Site tagline |
| `DOMAIN` | `localhost:5080` | Public domain |
| `PROTOCOL` | `http` | Protocol for URLs |
| `REGISTRATION` | `true` | Enable user registration |
| `CDN_DOMAIN` | (empty) | CDN domain for assets |
| `SMTP_HOST` | (empty) | SMTP server for emails |

### 3. Start services

```bash
docker compose up -d
```

This starts all services including:
- PostgreSQL database
- Redis cache
- Flask backend
- Nginx frontend
- Celery worker
- Documentation site

### 4. Initialize database

The backend initializes the database automatically on startup. To manually run migrations:

```bash
docker compose exec backend spacedock database migrate
```

## Service URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5080 |
| Backend API | http://localhost:9998 |
| Adminer (DB) | http://localhost:8081 |
| Documentation | http://localhost:8002 |
| Grafana | http://localhost:3000 |

## Development

### Backend development

The backend runs with hot-reloading enabled. Changes to Python files are automatically detected:

```bash
docker compose up -d backend
docker compose logs -f backend
```

### Frontend development

For frontend development, build the frontend image:

```bash
docker compose build frontend
docker compose up -d frontend
```

### Database seeding

To seed the database with test data:

```bash
docker compose exec backend spacedock database populate \
  --num-users 50 \
  --mods-per-user-min 0 \
  --mods-per-user-max 5 \
  --versions-per-mod-min 1 \
  --versions-per-mod-max 5
```

## Stopping services

```bash
# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v
```

## Troubleshooting

### Database not ready

If the backend fails to connect to the database:

```bash
docker compose logs db
docker compose restart db backend
```

### Redis connection issues

```bash
docker compose logs redis
docker compose restart redis
```

### Frontend not loading

Check nginx logs:

```bash
docker compose logs frontend
```