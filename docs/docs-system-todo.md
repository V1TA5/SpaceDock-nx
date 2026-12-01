# Documentation System Implementation Plan

## Architecture

**Single portal approach:** Astro Starlight as unified documentation site, with generated content embedded. Avoid tool sprawl — one nav, multiple sources.

```
docs/
├── docs-site/              # Astro Starlight portal
│   ├── src/content/docs/   # Manual docs (MDX)
│   ├── public/             # Static assets
│   └── package.json
├── generated/              # Generated docs (not committed)
│   ├── api/                # OpenAPI spec (JSON)
│   ├── python/             # Sphinx output
│   └── typescript/         # TypeDoc output
├── sphinx/                 # Sphinx config
│   ├── conf.py
│   └── index.rst
└── typedoc.json            # TypeDoc config
```

## Phases

### Phase 1: Documentation Portal ✅ COMPLETE

- [x] Install Astro Starlight
- [x] Write core manual documentation
- [x] Add Mermaid diagrams
- [x] Add docs service to docker compose
- [x] Create Dockerfile for docs
- [x] Test docs service in container
### Phase 2: OpenAPI + API Reference (Day 1-2)

4. **Install Flask-Smorest** (or equivalent)
   - Add to backend requirements
   - Add schema definitions to Flask endpoints

5. **Generate OpenAPI spec**
   - Script: `docs/scripts/generate-openapi.py`
   - Output: `docs/generated/api/openapi.json`

6. **Add Scalar API Reference to Starlight**
   - Embed Scalar component in `docs-site/src/content/docs/api.md`
   - Load OpenAPI spec

### Phase 3: Python API Docs (Day 2)

7. **Add Sphinx configuration**
   - `docs/sphinx/conf.py`
   - Configure autodoc for Flask blueprints, models, services

8. **Write docstrings**
   - Add Google-style docstrings to public functions/classes
   - Focus on API endpoints, models, services

9. **Generate Python docs**
   - Script: `docs/scripts/generate-python-docs.py`
   - Output: `docs/generated/python/`
   - Link from Starlight

### Phase 4: TypeScript API Docs (Day 2)

10. **Add TypeDoc configuration**
    - `docs/typedoc.json`
    - Configure for frontend/src/ exports

11. **Write JSDoc comments**
    - Add to public components, hooks, utilities
    - Focus on API surface, not private implementation

12. **Generate TypeScript docs**
    - Script: `docs/scripts/generate-ts-docs.js`
    - Output: `docs/generated/typescript/`
    - Link from Starlight

### Phase 5: Component Documentation (Day 3)

13. **Add Storybook** (optional — depends on complexity)
    - Create stories for Radix-based components
    - Use Autodocs for prop documentation
    - Consider: Is Storybook worth the complexity for this project?

    *Alternative:* Document components directly in Starlight with MDX examples.

### Phase 6: Docker Compose Integration (Day 3)

14. **Add docs service to docker-compose.yml**
    ```yaml
    docs:
      build:
        context: .
        dockerfile: Dockerfile.docs
      ports:
        - "8001:4321"
      volumes:
        - ./docs:/app/docs
        - ./SpaceDock:/app/backend
        - ./frontend:/app/frontend
      depends_on:
        - backend  # For OpenAPI generation
    ```

15. **Create Dockerfile.docs**
    - Multi-stage build
    - Install Node.js, Python dependencies
    - Build Starlight site
    - Serve with Vite dev server (dev mode)

16. **Create build/dev scripts**
    - `docs/scripts/build.sh` — Full docs build
    - `docs/scripts/dev.sh` — Live reload dev server

### Phase 7: CI/CD Integration (Day 3-4)

17. **Add docs build to CI**
    - Run on PRs that touch `docs/`, `SpaceDock/`, `frontend/`
    - Validate docs build
    - Check for broken links

18. **Add docs deployment**
    - Deploy to GitHub Pages or similar
    - Trigger on main branch pushes

## Tooling Choices

| Tool | Purpose | Why |
|------|---------|-----|
| Astro Starlight | Main portal | Modern, fast, good docs UX |
| Flask-Smorest | OpenAPI generation | Flask-native, automatic |
| Scalar | API reference | Modern, interactive |
| Sphinx + autodoc | Python docs | Industry standard |
| TypeDoc | TypeScript docs | Type-aware, accurate |
| Mermaid | Diagrams | Text-based, versionable |
| Docker | Deployment | Consistent environment |

## Docker Compose Integration Plan

**Dev mode:**
- `docker compose up docs` — Start Starlight dev server on :8001
- Live reload for manual docs
- Regenerate API docs on change (watch mode)

**Build mode:**
- `docker compose run docs-build` — Build static site
- Output to `docs/docs-site/dist/`
- Deploy as static files

**OpenAPI generation:**
- Run as part of docs build
- Requires backend container (for Flask app loading)
- Or run as standalone script with mock app context

## Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| Tool sprawl | Single portal, embed generated content |
| Generated docs drift | CI validates build on PRs |
| Over-engineering | Skip Storybook if not needed |
| Maintenance burden | Automate generation, minimize manual docs |
| Docker complexity | Simple multi-stage build, no extra services |

## Alternative: Simplified Approach

If full system is overkill:

1. Starlight portal with manual docs + Mermaid diagrams
2. OpenAPI generation + Scalar API reference
3. Skip Sphinx/TypeDoc — use Starlight's code block examples instead

This covers 80% of value with 50% of effort. Add Sphinx/TypeDoc later if needed.

## Next Steps

1. Review this plan
2. Decide: Full system or simplified approach?
3. Start with Phase 1 (Portal + manual docs)
4. Iterate based on feedback