---
title: "Backend Architecture"
description: "Flask backend architecture and components."
---

# Backend Architecture

The SpaceDock backend is built with Flask (Python 3.12) and follows a modular architecture.

## Technology Stack

- **Framework**: Flask 3.x
- **Database ORM**: SQLAlchemy 1.4.x
- **Task Queue**: Celery 5.x
- **Cache**: Redis via Flask-Caching
- **Database**: PostgreSQL 11+
- **Migration**: Alembic

## Directory Structure

```
SpaceDock/
├── app.py              # Flask application factory
├── celery.py           # Celery configuration
├── database.py         # SQLAlchemy session management
├── config.py           # Application configuration
├── models/             # Database models
├── blueprints/         # Route blueprints
│   ├── api.py          # REST API routes
│   ├── accounts.py     # User account routes
│   ├── mods.py         # Mod management routes
│   └── admin.py        # Admin panel routes
├── utils/              # Utility functions
└── templates/          # Server-rendered templates
```

## Application Factory

The backend uses the Flask application factory pattern:

```python
# SpaceDock/app.py
from flask import Flask

def create_app(config=None):
    app = Flask(__name__)
    app.config.from_object(config)

    # Initialize extensions
    db.init_app(app)
    cache.init_app(app)
    login_manager.init_app(app)

    # Register blueprints
    from SpaceDock.blueprints import api, accounts, mods, admin
    app.register_blueprint(api.api, url_prefix='/api')
    app.register_blueprint(accounts.accounts)
    app.register_blueprint(mods.mods)
    app.register_blueprint(admin.admin, url_prefix='/admin')

    return app
```

## Database Models

Key models include:

- **User**: User accounts, profiles, authentication
- **Mod**: Mod metadata, categories, download counts
- **ModVersion**: Individual mod versions with files
- **Game**: Game definitions and versions
- **Comment**: User comments on mods
- **Blog**: Blog posts and pages

## API Blueprints

Each feature has a dedicated blueprint:

### API Blueprint (/api/)

- Versioned REST endpoints
- JSON request/response handling
- Rate limiting and authentication

### Accounts Blueprint

- User registration and login
- Password reset and email verification
- Profile management

### Mods Blueprint

- Mod CRUD operations
- File upload and version management
- Search and filtering

## Background Tasks

Celery handles asynchronous tasks:

- Email sending
- File virus scanning
- Cache invalidation
- Scheduled maintenance
- Search index updates

## Configuration

Configuration is loaded from environment variables:

```bash
FLASK_APP=SpaceDock.app:app
FLASK_ENV=development
CONNECTION_STRING=postgresql://user:pass@db:5432/spacedock
REDIS_CONNECTION=redis://redis:6379/0
```