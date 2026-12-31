# Python

A single multi-stage `Dockerfile` for Python projects with a `local` target for Docker Compose development and a `release` target (the default last stage) for production. Both are rendered from one `setup.bp` blueprint — Python version, system packages, and variables are defined once and flow into every generated file.

## Files

| File | Purpose |
|------|---------|
| `setup.bp` | Blueprint — Python version, system packages, required variables |
| `Dockerfile.tmpl` | Single multi-stage Dockerfile — `local` target for dev, `release` target for production |
| `entrypoint.sh.tmpl` | Release entrypoint — runs pre-start tasks then execs CMD |
| `local-entrypoint.sh.tmpl` | Local entrypoint — syncs deps, runs pre-start tasks, then execs CMD |
| `.dockerignore.tmpl` | Excludes venv, cache, secrets, and editor files from build context |

## Variables

Variables are resolved in this order: `--var` flag → `var` in `setup.bp` → template default.

| Variable | Required | Template default | Description |
|----------|----------|-----------------|-------------|
| `APP_NAME` | **yes** | — | Python module used as the app command (`python -m <APP_NAME>`) |
| `PYTHON_VERSION` | no | `3.12.3` | Python version — also used by mise — set in `setup.bp` to pin project-wide |
| `REGISTRY` | no | `docker.io` | Container registry prefix |
| `WORKDIR` | no | `/app` | Working directory inside the container |
| `PORT` | no | `8000` | Port exposed by the application |
| `UV_VERSION` | no | `latest` | uv version — pin for reproducible builds (e.g. `0.4.0`) |
| `CMD` | no | `python -m <APP_NAME>` | Release command |
| `CMD_LOCAL` | no | `CMD` | Local command (e.g. `python -m myapp --reload`) |
| `PRE_START` | no | — | Release pre-start commands (e.g. `python manage.py migrate && python manage.py collectstatic --no-input`) |
| `PRE_START_LOCAL` | no | — | Local pre-start commands (e.g. `uv run python manage.py seed_data`) |
| `HC_INTERVAL` | no | `30s` | Healthcheck check interval |
| `HC_TIMEOUT` | no | `5s` | Healthcheck per-check timeout |
| `HC_START_PERIOD` | no | `120s` | Healthcheck initial grace period for startup |
| `HC_RETRIES` | no | `3` | Healthcheck failed attempts before marking unhealthy |

Python version has a default of `3.12.3` (defined in `setup.bp`). The same value feeds both the Dockerfile build `ARG` and the `mise` tool version. Override per-project by editing `var PYTHON_VERSION` in `setup.bp`, or per-render with `--var PYTHON_VERSION=3.11.9`. Rendered as a build `ARG`, not an `ENV`, so it does not leak into the final image.

## Usage

**1. Copy this folder into your project.**

**2. Update `setup.bp`:**
- Optionally pin the Python version by adjusting `var PYTHON_VERSION 3.12.3` (the default is already sensible for most projects)
- Add system packages with `stage: build` (compile-time only) or `stage: runtime` (local, builder, and release)
- Uncomment any optional vars you want to pin project-wide

**3. Render all templates into your project:**

```bash
blueprint render setup.bp --template . --output . --var APP_NAME=myapp
```

This creates `Dockerfile`, `entrypoint.sh`, `.dockerignore`, and `local-entrypoint.sh` in the current directory.

**4. Build the local or release image:**

```bash
# Local development target (used by docker compose)
docker build --target local -t myapp:local .

# Release image — release is the last stage, so no --target is needed
docker build -t myapp:latest .
```

**5. Override variables at render time:**

```bash
blueprint render setup.bp --template . --output . \
  --var APP_NAME=myapp \
  --var REGISTRY=ghcr.io \
  --var PORT=9000 \
  --var PYTHON_VERSION=3.11.9 \
  --var UV_VERSION=0.4.0 \
  --var CMD="gunicorn myapp.wsgi" \
  --var CMD_LOCAL="python -m myapp --reload" \
  --var PRE_START="python manage.py migrate && python manage.py collectstatic --no-input" \
  --var PRE_START_LOCAL="uv run python manage.py seed_data" \
  --var HC_START_PERIOD=180s \
  --var HC_RETRIES=5
```

**6. Check for drift in CI:**

```yaml
- name: Check Dockerfile is up to date
  run: |
    blueprint check setup.bp \
      --template . \
      --against . \
      --var APP_NAME=myapp \
      --var PRE_START="python manage.py migrate" \
      --var PRE_START_LOCAL="uv run python manage.py seed_data"
```

## Dockerfile — stages

**`base`** — Python slim image with runtime system packages, the shared `VIRTUAL_ENV=/venv`, Python runtime env vars, `WORKDIR`, and `EXPOSE`. Every later stage starts from here.

**`uv`** — adds uv/uvx and configures uv for containers (`UV_PROJECT_ENVIRONMENT=/venv`, `UV_NO_MANAGED_PYTHON=1`, `UV_PYTHON_DOWNLOADS=never`). Shared by local and builder.

**`local`** — builds on `uv`, adds build-stage system packages, and sets the local entrypoint and command. It does not copy application code or install dependencies at build time: `.:/app` and a named `/venv` volume are mounted by Docker Compose, and `local-entrypoint.sh` runs `uv sync` on start. Build it with `--target local`.

**`builder`** — builds on `uv`, adds build-stage system packages, creates `/venv`, and installs only production dependencies via `uv sync --frozen --no-install-project --no-editable --no-dev`. Lockfiles are bind-mounted (not copied) so they don't create an extra layer; the layer is cached until `pyproject.toml` or `uv.lock` change. Finally it copies the application code.

**`release`** — starts from `base` (no uv, no build tools), creates the non-root `app` user (uid/gid 1001), copies `/venv` and the app from `builder` with `COPY --link`, and sets `PATH=/venv/bin:$PATH`, OCI labels, healthcheck, entrypoint, and command. It is the last stage, so a plain `docker build .` produces the release image.

Python version and uv version are passed as build `ARG`s — they do not appear in `docker inspect` on the final image. The same `PYTHON_VERSION` value feeds both the Dockerfile and the `mise` tool version.

## entrypoint.sh — what it does

`ENTRYPOINT` is a wrapper script, not the application binary. It runs pre-start tasks (e.g. database migrations) and then `exec "$@"` to hand off to `CMD`. This is the correct Docker pattern:

- `ENTRYPOINT ["./entrypoint.sh"]` — always runs, handles setup
- `CMD ["python", "-m", "myapp"]` — the actual application, passed as `$@` to the entrypoint

Pre-start tasks are configured via blueprint variables instead of editing the entrypoint directly:

- `PRE_START` — commands for the **release** entrypoint (e.g. migrations)
- `PRE_START_LOCAL` — commands for the **local** entrypoint (e.g. seeding)

```bash
blueprint render setup.bp --template . --output . \
  --var APP_NAME=myapp \
  --var PRE_START="python manage.py migrate && python manage.py collectstatic --no-input" \
  --var PRE_START_LOCAL="uv run python manage.py seed_data"
```

This keeps the entrypoint files unchanged, so `blueprint check` never flags them as drift. The `exec` ensures the app process receives signals correctly (PID 1).

## Local target — what it does

The `local` target is a single stage with no build-time dependency install and no application `COPY`. Mount the code and a named `/venv` volume so dependencies persist across restarts; `local-entrypoint.sh` runs `uv sync` on every start (near-instant when nothing changed thanks to the uv cache and the mounted volume).

```yaml
# docker-compose.yml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: local
    volumes:
      - .:/app
      - venv:/venv
    ports:
      - "8000:8000"
    command: ["python", "-m", "myapp", "--reload"]

volumes:
  venv:
```

## Best practices applied

- `# syntax=docker/dockerfile:1` — enables BuildKit features
- One multi-stage Dockerfile: shared `base` and `uv` stages, a `local` target for compose, and `release` as the last default stage
- `ARG` for build-time values (Python version, uv version, registry) — not leaked into final image
- `--mount=type=bind` for lockfiles — no extra layer for dependency installation
- `--mount=type=cache` for uv cache — faster rebuilds
- `COPY --link` in the release stage — fast, cache-friendly layer reuse from the builder
- `/venv` kept outside the code directory so mounting `.:/app` never hides the virtualenv
- `/uvx` copied alongside `/uv` — both binaries available
- `UV_COMPILE_BYTECODE=1` — pre-compiles `.pyc` for faster container startup
- `UV_NO_PROGRESS=1` — clean build output
- Non-root user with explicit uid/gid 1001 and `--no-create-home`
- `PYTHONFAULTHANDLER=1` — dumps tracebacks on segfaults
- `PYTHONHASHSEED=random` — prevents hash seed attacks
- `HEALTHCHECK` with configurable interval, timeout, start-period, and retries — override per app via `HC_INTERVAL`, `HC_TIMEOUT`, `HC_START_PERIOD`, `HC_RETRIES`
- OCI image labels (`org.opencontainers.image.*`) — fill in `source` and `licenses`
- `.dockerignore` — excludes `.venv`, secrets, editor files, and build artifacts
- `stage: build` / `stage: runtime` on `install` rules — runtime packages go in `base` (local, builder, release); build tools go in `local` and `builder` only
- `ENTRYPOINT` is a shell wrapper (`entrypoint.sh`), not the app binary — runs pre-start tasks configured via `PRE_START`, then `exec "$@"` to hand off to `CMD` with correct signal handling
- `CMD` / `CMD_LOCAL` are the actual application commands — overridable per environment without changing the entrypoint
- `PRE_START` / `PRE_START_LOCAL` variables for pre-start hooks — release and local can differ; no manual edits to entrypoint files, so `blueprint check` never flags drift
- Local entrypoint always syncs dependencies on start — with the uv cache and `/venv` volume it's near-instant, ensures deps match mounted code
