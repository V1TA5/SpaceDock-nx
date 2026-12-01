---
title: "SpaceDock Documentation"
description: "Official documentation for SpaceDock mod hosting platform."
---

# SpaceDock Documentation

SpaceDock is a community-driven mod hosting platform for Kerbal Space Program and other games.

## Quick Links

- [Getting Started](/getting-started) - Set up SpaceDock locally
- [API Reference](/api) - REST API documentation
- [Architecture](/architecture/system) - System design and components
- [Deployment](/deployment) - Production deployment guide

## Features

- **Mod Management**: Upload, version, and organize mods
- **User System**: Registration, authentication, profiles
- **Search & Discovery**: Full-text search with filters
- **Blog System**: Built-in blog for community news
- **Analytics**: Matomo integration for privacy-focused analytics
- **Anti-virus**: ClamAV file scanning for uploaded files

## Technology Stack

### Frontend
- React 19 with TypeScript
- Vite build tool
- StyleX for styling
- Radix UI for components

### Backend
- Flask (Python 3.12)
- PostgreSQL database
- Redis for caching
- Celery for background tasks

### DevOps
- Docker and Docker Compose
- Nginx web server
- Matomo analytics
- Pyroscope profiling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## License

SpaceDock is released under the MIT License.