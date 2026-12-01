---
title: "Deployment"
description: "Production deployment guide for SpaceDock."
---

# Deployment

This guide covers deploying SpaceDock to production.

## Production Stack

The production stack uses the same Docker containers as development, with optimized configurations.

## Deployment Steps

### 1. Build production images

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml build
```

### 2. Set production environment

Edit .env with production values:

```env
ENVIRONMENT=prod
DOMAIN=yourdomain.com
PROTOCOL=https
SECRET_KEY=your-secret-key
POSTGRES_PASSWORD=your-db-password
CONNECTION_STRING=postgresql://user:pass@db:5432/spacedock
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_USER=noreply@yourdomain.com
SMTP_PASSWORD=your-smtp-password
```

### 3. Start services

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### 4. SSL Configuration

Use Let's Encrypt for SSL certificates:

```bash
docker run --rm -it \
  -v /etc/letsencrypt:/etc/letsencrypt \
  -v /var/log/letsencrypt:/var/log/letsencrypt \
  certbot/certbot certonly --standalone -d yourdomain.com
```

Configure Nginx to use the certificates.

## Scaling

SpaceDock scales horizontally by adding more backend instances:

```yaml
services:
  backend:
    deploy:
      replicas: 3
```

All instances share the same PostgreSQL database and Redis cache.

## Monitoring

Production deployments should include:

- **Pyroscope**: CPU profiling
- **OpenTelemetry**: Distributed tracing
- **Grafana**: Metrics and dashboards
- **Prometheus**: Metrics collection

## Backup Strategy

### Database Backup

```bash
# Daily backup script
docker compose exec db pg_dump -U postgres spacedock > backup-$(date +%Y%m%d).sql
```

### Storage Backup

```bash
# Backup storage volume
tar -czf storage-backup-$(date +%Y%m%d).tar.gz /opt/spacedock/storage
```

## Health Checks

All services have health checks defined in the compose files. Monitor with:

```bash
docker compose ps
```

## Log Management

Logs are collected by the Alloy collector and sent to Grafana for visualization.

Backend logs: `docker compose logs -f backend`
Frontend logs: `docker compose logs -f frontend`
Database logs: `docker compose logs -f db`