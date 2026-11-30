# SpaceDock Test Suite

## Overview

The SpaceDock test suite uses pytest with the Flask test client. Tests run in a Docker Compose development environment with an ephemeral database populated with test data.

## Running Tests

### From host machine

```bash
docker compose up -d --build backend
docker compose exec backend python -m pytest tests/ -v --tb=short
```

### In development container

```bash
python -m pytest tests/ -v
```

### Specific test files

```bash
# Run only API tests
docker compose exec backend python -m pytest tests/test_api_mods.py -v

# Run only legacy compatibility tests
docker compose exec backend python -m pytest tests/test_api_legacy.py -v

# Run basic smoke tests
docker compose exec backend python -m pytest tests/test_basic.py -v
```

## Test Structure

```
tests/
├── conftest.py          # Pytest fixtures: test DB setup, client fixture
├── test_admin_pages.py  # Admin page tests
├── test_anonymous.py    # Anonymous user tests
├── test_antivirus.py    # Antivirus scanning tests
├── test_api_auth.py     # Authentication API tests
├── test_api_games.py    # Games API tests
├── test_api_legacy.py   # Legacy API compatibility tests
├── test_api_mods.py     # Mods API tests
├── test_api_new.py      # New API tests
├── test_api_publishers.py # Publishers API tests
├── test_api_users.py    # Users API tests
├── test_basic.py        # Basic smoke tests
├── test_blog_pages.py   # Blog page tests
├── test_celery.py       # Celery task tests
├── test_custom_json.py  # Custom JSON serialization tests
├── test_email.py        # Email sending tests
├── test_helpers.py      # Helper function tests
├── test_kerbdown.py     # Kerbdown Markdown parser tests
├── test_lists_pages.py  # Lists page tests
├── test_mod_crud.py     # Mod CRUD operations tests
├── test_models.py       # Database model tests
├── test_notification.py # Notification tests
├── test_pages.py        # Frontend page tests
├── test_profile_pages.py # Profile page tests
├── test_purge.py        # Purge tests
├── test_search.py       # Search tests
├── test_session.py      # Session tests
└── test_thumbnail.py    # Thumbnail generation tests
```

## Fixtures

### `app`
Flask application instance with test configuration. Creates an in-memory SQLite database.

### `client`
Flask test client for making HTTP requests.

### `db_session`
Database session for direct DB operations in tests.

## Writing New Tests

### API Test Template

```python
import json

def test_my_endpoint(client):
    """Test description."""
    # Make request
    response = client.get('/api/game/1/mods/browse/all')
    
    # Check status
    assert response.status_code == 200
    
    # Parse response
    data = json.loads(response.data)
    
    # Assert response structure
    assert 'page' in data
    assert 'pages' in data
    assert 'mods' in data
```

### Legacy Compatibility Test Template

```python
def test_legacy_compatibility(client):
    """Ensure legacy routes return compatible response format."""
    # Legacy route
    legacy = client.get('/api/browse')
    legacy_data = json.loads(legacy.data)
    
    # New route
    new = client.get('/api/game/1/mods/browse/all')
    new_data = json.loads(new.data)
    
    # Compare structure
    legacy_keys = set(legacy_data.keys())
    new_keys = set(new_data.keys())
    missing = legacy_keys - new_keys
    assert not missing, f"New route missing fields: {missing}"
```

## Test Data

The Docker Compose development environment populates the database with:
- 50 test users
- Multiple games with versions
- Mods across various games and categories
- Download and follow events

Test data is regenerated on each container restart via the `spacedock database populate` command.

## Test Philosophy

1. **Integration over unit**: Tests exercise the full HTTP stack through the Flask test client
2. **Legacy compatibility**: All legacy routes are tested to ensure backward compatibility
3. **Response structure**: Tests verify response field names and types
4. **Error handling**: Tests verify correct HTTP status codes for error cases
5. **Database-backed**: Tests run against a real (ephemeral) PostgreSQL database

## Adding New Endpoints

When adding a new API endpoint:

1. Write test in appropriate test file
2. Test happy path (200 status, correct structure)
3. Test error cases (404, 403, 400)
4. Test legacy compatibility if applicable
5. Run full test suite to ensure no regressions