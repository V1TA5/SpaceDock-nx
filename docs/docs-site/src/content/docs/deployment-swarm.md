---
title: "Docker Swarm Deployment"
description: "Deploying SpaceDock with Docker Swarm."
---

# Docker Swarm Deployment

SpaceDock can be deployed using Docker Swarm for production scaling and high availability.

## Prerequisites

- Docker Swarm cluster initialized
- At least 3 worker nodes
- Load balancer for ingress

## Stack File

SpaceDock uses a `docker-stack.yml` file for Swarm deployment:

```bash
docker stack deploy -c docker-stack.yml spacedock
```

## Services

### Backend

```yaml
services:
  backend:
    image: spacedock_backend
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '1.0'
          memory: 512M
    environment:
      - CONNECTION_STRING
      - REDIS_CONNECTION
    networks:
      - spacedock
```

### Frontend

```yaml
  frontend:
    image: spacedock_frontend
    ports:
      - "80:80"
      - "443:443"
    deploy:
      replicas: 2
```

### Database

```yaml
  db:
    image: postgres:11
    volumes:
      - pgdata:/var/lib/postgresql/data
    deploy:
      placement:
        constraints:
          - node.role == manager
```

## Network Configuration

Swarm uses overlay networks:

```yaml
networks:
  spacedock:
    driver: overlay
    attachable: true
```

## Volumes

Persistent volumes use named volumes:

```yaml
volumes:
  pgdata:
  redisdata:
  storage:
```

## Scaling

Scale services independently:

```bash
docker service scale spacedock_backend=5
docker service scale spacedock_frontend=3
```

## Monitoring

Swarm provides built-in monitoring:

```bash
docker stack services spacedock
docker service ps spacedock_backend
```