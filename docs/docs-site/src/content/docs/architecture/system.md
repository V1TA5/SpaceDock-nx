---
title: "System Architecture"
description: "High-level overview of the SpaceDock system architecture."
---

# System Architecture

SpaceDock follows a modern microservices architecture with clear separation of concerns.

## Architecture Diagram

```mermaid
graph TB
    User[User Browser] --> Frontend[Nginx Frontend]
    Frontend --> Backend[Flask Backend]
    Frontend --> CDN[CDN / Storage]
    Backend --> DB[(PostgreSQL)]
    Backend --> Redis[(Redis)]
    Backend --> Celery[Celery Workers]
    Backend --> ClamAV[ClamAV Antivirus]
    Celery --> Redis
    ClamAV --> Storage[(Storage Volume)]

    subgraph "Observability"
        Pyroscope[Pyroscope]
        Alloy[Alloy Collector]
        Grafana[Grafana]
        Tempo[Tempo Traces]
    end

    Backend --> Pyroscope
    Backend --> Alloy
    Celery --> Pyroscope
    Celery --> Alloy
    Alloy --> Grafana
    Alloy --> Tempo
```

## Service Overview

| Service | Technology | Port | Description |
|---------|------------|------|-------------|
| Frontend | Nginx + React | 5080 | Static file server, reverse proxy |
| Backend | Flask (Python) | 9998 | REST API, business logic |
| Database | PostgreSQL | 5432 | Primary data store |
| Cache | Redis | 6379 | Session cache, job queue |
| Celery | Python Celery | N/A | Background task processing |
| ClamAV | ClamAV | N/A | File virus scanning |
| Adminer | PHP | 8081 | Database management UI |

## Design Principles

### Containerization

All services run in Docker containers, providing:
- Isolated dependencies
- Reproducible environments
- Easy scaling and deployment
- Resource limits

### Sub-compose Pattern

The main `docker-compose.yml` includes sub-compose files:

```yaml
include:
  - path: ./docs/compose.yml
  - path: ./observability/compose.yml
```

This enables:
- Modular service definitions
- Independent service development
- Optional service inclusion

### Single Source of Truth

The root `.env` file is the single source of truth for all configuration:
- Build-time arguments (Docker build args)
- Runtime environment variables
- Database connection strings
- Service endpoints

## Communication Patterns

### Synchronous (HTTP)

- Frontend ↔ Backend: REST API calls
- Backend → CDN: File downloads

### Asynchronous (Message Queue)

- Backend → Celery: Job submission via Redis
- Celery → Redis: Task results and status updates

### Direct Storage

- Backend → PostgreSQL: CRUD operations
- Backend → Redis: Caching and session storage
- Backend → ClamAV: File scanning