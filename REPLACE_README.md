# SpaceDock-nx alpha replacement files

This is an overlay, not a full repository. Extract it into the root of a clean checkout of the `alpha` branch and allow the included files to overwrite the originals.

## Files included

- `.gitignore` — excludes local secrets, caches, DB files, backup archives, generated frontend output, test output and machine-specific IDE settings.
- `.env.example` — removes weak sample passwords and signing keys. Fill required values before Compose startup.
- `Dockerfile`, `generate_config.py`, `SpaceDock/app.py` — move signing, SMTP and hook secrets out of build arguments/image layers, require a signing key at runtime, and use Python 3.12 (already used by backend CI).
- `docker-compose.yml` — requires development DB/session secrets, binds local admin ports to loopback, removes forced Alembic stamping and removes destructive automatic population at every startup.
- `docker-compose-prod.yml` — removes the independent non-replicating PostgreSQL container, uses one Redis broker, runs one dedicated Celery Beat, removes public Adminer publishing, passes runtime secrets and public-domain settings, and pins backend/frontend/ClamAV to the same manager node while they use local bind-mounted storage. Backend and frontend stay at one replica until shared storage and migration orchestration exist.
- `SpaceDock/objects.py` — fixes Flask-Login user status attributes.
- `SpaceDock/blueprints/accounts.py` — fixes logged-in detection and blocks external `return_to` redirects.
- `SpaceDock/blueprints/api.py` — hashes changed passwords, accepts documented password fields and JSON login, checks account confirmation, protects private profile/unpublished data, validates browse pagination/category, corrects version-edit HTTP semantics, rejects uploads if ClamAV is unavailable, and removes mod storage on API deletion.
- `SpaceDock/antivirus.py` — fails closed on scan failure and uses the configured quarantine key.
- `SpaceDock/search.py` — gives the new-mod ranking bonus only to mods created in the last 30 days.
- `frontend/src/main.tsx` — removes an import whose target file is absent from the source snapshot.
- `frontend/src/pages/ModsList.tsx`, `frontend/src/features/mods/api/modsList.ts` — fixes declaration order/error text and normalizes backend list response shapes.
- `frontend/Dockerfile`, `docker-compose.yml` — use the same-origin `/api` URL instead of browser-side `localhost:9998`; removes an unpinned global npm upgrade during image build.
- `.github/workflows/pytest.yml`, `.github/workflows/frontend.yml` — add backend and frontend CI paths for both `master` and `alpha`.
- `tests/test_antivirus.py` — changes tests to expect fail-closed scanner behavior.

## Apply

```bash
unzip -o SpaceDock-nx-alpha-replacements.zip -d .
git diff --check
git status --short
```

Review the complete diff before committing. Do not copy this overlay over an unrelated branch.

## Required setup

1. Copy `.env.example` to `.env` and set at least `POSTGRES_PASSWORD`, `CONNECTION_STRING`, and `SECRET_KEY`. Make the password in the connection string match `POSTGRES_PASSWORD`.
2. Generate a signing key, for example:
   `python -c "import secrets; print(secrets.token_urlsafe(48))"`
3. Keep `.env` untracked. Rotate any credentials that were used outside disposable local development.
4. For `docker-compose-prod.yml`, set `DOMAIN`, `API_HOST`, and `WEB_HOST` to the real public hostnames; set `PROTOCOL=https`. `API_HOST` and `WEB_HOST` must be hostnames only, without scheme or port.
5. Development startup no longer seeds example records automatically. For a fresh disposable database, run `docker compose exec backend spacedock database populate` manually. This command truncates and recreates core tables; never run it against data you need.

## Deliberate non-changes / remaining work

- PostgreSQL 11 is retained in production Compose. Do not change its major version while reusing the existing data volume. Plan and test a backup plus `pg_upgrade` or dump/restore before moving to a supported major release.
- Production backend is set to one replica because current mod storage is a host bind mount and DB migrations run at startup. Multi-replica deployment needs shared persistent storage and a one-shot migration job.
- Redis is a single instance, not HA. It prevents Celery workers from being routed to unrelated standalone Redis containers. Add authentication, TLS and appropriate network controls before any broader exposure.
- Some React flows still call backend routes not present in the Flask API (including parts of registration/password recovery, blog, random-mod and upload flows). This overlay does not invent API contracts for missing endpoints.
- Runtime verification is still required: run the test suites, frontend build and a staging deployment. This overlay was checked statically; it is not a production sign-off.
