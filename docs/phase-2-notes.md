# Phase 2: OpenAPI Integration - Implementation Notes

## What was done:

### 1. Flask-Smorest Integration (simplified approach)
- Created OpenAPI generation script at `docs/scripts/generate-openapi.py`
- Script inspects Flask app routes and generates OpenAPI 3.0 spec
- Output: `docs/generated/api/openapi.json`

### 2. Scalar API Reference
- Installed `@scalar/api-reference@latest` in docs-site
- Created API reference page at `docs/docs-site/src/content/docs/api.md`
- Uses Scalar's React component with dark theme
- Points to generated OpenAPI spec

### 3. Docker Integration
- Docs build now includes API reference page
- OpenAPI spec generation runs as separate step (not automated in compose yet)

## Remaining work for Phase 2:
- [ ] Automate OpenAPI spec generation in Docker build
- [ ] Test API docs generation end-to-end
- [ ] Add Flask-Smorest decorators to endpoints for richer spec

## Next: Phase 3 (Python API Docs with Sphinx)
