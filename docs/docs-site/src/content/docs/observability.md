---
title: "Observability"
description: "Observability stack for SpaceDock."
---

# Observability Stack

SpaceDock uses a comprehensive observability stack for monitoring, tracing, and profiling.

## Architecture

```mermaid
graph TB
    Backend[Flask Backend] --> Pyroscope[Pyroscope]
    Backend --> Alloy[Alloy Collector]
    Celery[Celery Worker] --> Pyroscope
    Celery --> Alloy
    Alloy --> Grafana[Grafana]
    Alloy --> Tempo[Tempo]
    Pyroscope --> Grafana
```

## Components

### Pyroscope (CPU Profiling)

- **Purpose**: Continuous CPU profiling
- **Access**: http://localhost:4040
- **Integration**: Automatic via Pyroscope SDK

#### Configuration

```env
PYROSCOPE_SERVER_ADDRESS=http://pyroscope:4040
PYROSCOPE_APP_NAME=spacedock.backend
PYROSCOPE_ENABLED=true
```

#### Backend Integration

```python
import pyroscope
pyroscope.init(app_name="spacedock.backend")
```

#### Celery Integration

```python
import pyroscope
pyroscope.init(app_name="spacedock.celery")
```

### OpenTelemetry (Tracing)

- **Purpose**: Distributed tracing
- **Protocol**: OTLP over HTTP/protobuf
- **Endpoint**: http://alloy:4318

#### Configuration

```env
OTEL_SERVICE_NAME=spacedock-api
OTEL_EXPORTER_OTLP_ENDPOINT=http://alloy:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
```

#### Backend Instrumentation

```python
from opentelemetry import trace
from opentelemetry.instrumentation.flask import FlaskInstrumentor

FlaskInstrumentor().instrument_app(app)
```

### Grafana (Dashboards)

- **Purpose**: Metrics visualization and dashboards
- **Access**: http://localhost:3000
- **Default Credentials**: admin/admin

#### Default Dashboards

- CPU Usage
- Memory Usage
- Request Rate
- Error Rate
- Latency

### Alloy (Collector)

- **Purpose**: Metrics and trace collection
- **Protocol**: OTLP receiver
- **Endpoint**: http://alloy:4318

#### Configuration

Alloy is configured via the observability compose file.

## Monitoring

### Key Metrics

| Metric | Source | Description |
|--------|--------|-------------|
| cpu_usage | Pyroscope | CPU utilization |
| memory_usage | Pyroscope | Memory utilization |
| request_rate | OpenTelemetry | Requests per second |
| error_rate | OpenTelemetry | Error percentage |
| latency_p95 | OpenTelemetry | 95th percentile latency |

### Alerts

Configure alerts in Grafana for:

- High CPU usage (>80%)
- High memory usage (>90%)
- High error rate (>5%)
- High latency (>1s)

## Profiling

### CPU Profiling

Use Pyroscope to identify CPU hotspots:

1. Navigate to Pyroscope UI (http://localhost:4040)
2. Select the application (spacedock.backend or spacedock.celery)
3. Choose a time range
4. Analyze the flame graph

### Memory Profiling

Pyroscope also provides memory profiling:

1. Navigate to Pyroscope UI
2. Switch to memory view
3. Analyze allocation patterns

## Logs

### Backend Logs

```bash
docker compose logs -f backend
```

### Celery Logs

```bash
docker compose logs -f celery
```

### Frontend Logs

```bash
docker compose logs -f frontend
```

### Database Logs

```bash
docker compose logs -f db
```

## Health Checks

All services have health checks defined in the compose files. Monitor with:

```bash
docker compose ps
```