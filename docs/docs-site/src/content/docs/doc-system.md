---
title: "Doc System"
description: "Documentation system architecture and tools."
---

# Doc System

SpaceDock uses a unified documentation system with multiple tools for different documentation needs.

## Architecture

```mermaid
graph TB
    User[User] --> DocsSite[Astro Starlight Docs]
    User --> ApiDocs[Sphinx API Docs]
    User --> TypeDocs[TypeDoc Frontend Docs]

    DocsSite --> Markdown[Markdown Files]
    ApiDocs --> PythonDocstrings[Python Docstrings]
    TypeDocs --> TypeScriptJSDoc[TypeScript JSDoc]
```

## Tools

### Starlight (Main Docs)

- Framework: Astro + Starlight
- Content: Markdown with MDX support
- Build: `npm run build`
- Dev Server: `npm run dev` (port 4321)
- Docker: port 8002

### Sphinx (Python API Docs)

- Framework: Sphinx + autodoc
- Source: Python docstrings
- Build: `sphinx-build`
- Output: `/api-docs/`
- Docker: port 8002 (proxied)

### TypeDoc (TypeScript Docs)

- Framework: TypeDoc
- Source: TypeScript JSDoc comments
- Build: `typedoc`
- Output: `/typedoc/`
- Docker: port 8002 (proxied)

## Content Organization

```
docs/docs-site/src/content/docs/
├── index.md                  # Homepage
├── getting-started.md        # Quick start guide
├── api.md                    # REST API reference
├── components.md             # UI component docs
├── architecture/             # Architecture docs
│   ├── system.md
│   ├── backend.md
│   └── frontend.md
├── deployment.md             # Production deployment
├── deployment-swarm.md       # Docker Swarm deployment
├── frontend-development.md   # Frontend development guide
├── frontend-migration.md     # Migration guide
├── frontend-performance.md   # Performance optimization
├── frontend-stack.md         # Frontend technology stack
├── matomo-integration.md     # Matomo analytics integration
├── testing.md                # Testing strategy
├── contributing.md           # Contributing guide
├── faq.md                    # Frequently asked questions
├── changelog.md              # Version history
├── configuration.md          # Configuration reference
├── database-schema.md        # Database schema
└── observability.md          # Observability stack
```

## Adding Documentation

### New Page

1. Create a markdown file in `docs/docs-site/src/content/docs/`
2. Add frontmatter with title and description
3. Add link to sidebar in `docs/docs-site/astro.config.mjs`
4. Rebuild docs container

### Frontmatter Template

```yaml
---
title: "Page Title"
description: "Brief description of the page."
---
```

## Build and Deploy

### Local Development

```bash
docker compose up -d docs
# Access at http://localhost:8002/
```

### Production Build

```bash
docker compose build docs
docker compose up -d docs
```

### CI/CD

GitHub Actions workflow: `docs-build.yml`
- Triggers: push to `docs/` directory
- Builds docs
- Deploys to GitHub Pages

## Maintenance

### Updating Dependencies

```bash
cd docs/docs-site
npm update
```

### Checking Links

```bash
cd docs/docs-site
npm run check
```

### Regenerating API Docs

```bash
docker compose exec docs sphinx-build docs/api-docs/source docs/api-docs/build
```