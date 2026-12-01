---
title: "Testing"
description: "Testing strategy and tools for SpaceDock."
---

# Testing

SpaceDock uses a multi-layered testing approach.

## Test Suite

| Test Type | Tool | Location | Purpose |
|-----------|------|----------|---------|
| Unit Tests | Pytest | tests/unit/ | Individual functions and components |
| Integration Tests | Pytest | tests/integration/ | API endpoints and database operations |
| E2E Tests | Playwright | tests/e2e/ | Full application workflow |
| API Tests | Pytest + requests | tests/api/ | REST API contract testing |

## Running Tests

### Backend Tests

```bash
# Run all tests
pytest tests/

# Run specific test file
pytest tests/unit/test_models.py

# Run with coverage
pytest --cov=SpaceDock tests/
```

### Frontend Tests

```bash
cd frontend

# Unit tests
npm run test

# E2E tests
npm run test:e2e
```

## API Testing

API tests use the pytest framework with the requests library:

```python
# tests/api/test_games.py
import requests

def test_list_games():
    response = requests.get('http://localhost:9998/api/game/all')
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_game():
    response = requests.get('http://localhost:9998/api/game/1')
    assert response.status_code == 200
    assert 'name' in response.json()
```

## Test Database

Tests use a separate test database to avoid affecting production data:

```bash
export DATABASE_URL=postgresql://postgres:password@localhost:55432/spacedock_test
pytest tests/
```

## Coverage

Aim for >80% test coverage:

```bash
pytest --cov=SpaceDock --cov-report=html tests/
open htmlcov/index.html
```