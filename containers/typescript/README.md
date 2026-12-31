# TypeScript

A single multi-stage `Dockerfile` for TypeScript projects with a `local` target for Docker Compose development and a `release` target (the default last stage) for production. Both are rendered from one `setup.bp` blueprint — Node version, system packages, and variables are defined once and flow into every generated file.

## Files

| File | Purpose |
|------|---------|
| `setup.bp` | Blueprint — Node version, system packages, required variables |
| `Dockerfile.tmpl` | Single multi-stage Dockerfile — `local` target for dev, `release` target for production |
| `entrypoint.sh.tmpl` | Release entrypoint — runs pre-start tasks then execs CMD |
| `local-entrypoint.sh.tmpl` | Local entrypoint — syncs deps, runs pre-start tasks, then execs CMD |
| `.dockerignore.tmpl` | Excludes node_modules, dist, cache, secrets, and editor files from build context |

## Variables

Variables are resolved in this order: `--var` flag → `var` in `setup.bp` → template default.

| Variable | Required | Template default | Description |
|----------|----------|-----------------|-------------|
| `APP_NAME` | **yes** | — | Application name (used for labels, metadata) |
| `NODE_VERSION` | no | `22.14.0` | Node.js version — also used by mise — set in `setup.bp` to pin project-wide |
| `REGISTRY` | no | `docker.io` | Container registry prefix |
| `WORKDIR` | no | `/app` | Working directory inside the container |
| `PORT` | no | `3000` | Port exposed by the application |
| `CMD` | no | `node dist/index.js` | Release command |
| `CMD_LOCAL` | no | `CMD` (or `npx tsx watch src/index.ts` if `CMD` is unset) | Local command |
| `PRE_START` | no | — | Release pre-start commands (e.g. `npm run migrate && npx prisma generate`) |
| `PRE_START_LOCAL` | no | — | Local pre-start commands (e.g. `npx prisma db seed`) |
| `HC_INTERVAL` | no | `30s` | Healthcheck check interval |
| `HC_TIMEOUT` | no | `5s` | Healthcheck per-check timeout |
| `HC_START_PERIOD` | no | `120s` | Healthcheck initial grace period for startup |
| `HC_RETRIES` | no | `3` | Healthcheck failed attempts before marking unhealthy |

Node version has a default of `22.14.0` (defined in `setup.bp`). The same value feeds both the Dockerfile build `ARG` and the `mise` tool version. Override per-project by editing `var NODE_VERSION` in `setup.bp`, or per-render with `--var NODE_VERSION=20.11.0`. Rendered as a build `ARG`, not an `ENV`, so it does not leak into the final image.

## Usage

**1. Copy this folder into your project.**

**2. Update `setup.bp`:**
- Optionally pin the Node version by adjusting `var NODE_VERSION 22.14.0` (the default is already sensible for most projects)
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
  --var PORT=4000 \
  --var NODE_VERSION=20.11.0 \
  --var CMD="node dist/server.js" \
  --var CMD_LOCAL="npx tsx watch src/server.ts" \
  --var PRE_START="npm run migrate && npx prisma generate" \
  --var PRE_START_LOCAL="npx prisma db seed" \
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
      --var PRE_START="npm run migrate && npx prisma generate" \
      --var PRE_START_LOCAL="npx prisma db seed"
```

## Dockerfile — stages

**`base`** — Node slim image with runtime system packages, `WORKDIR`, and `EXPOSE`. Every later stage starts from here.

**`local`** — builds on `base`, adds build-stage system packages, switches to `NODE_ENV=development`, and sets the local entrypoint and command. It does not copy application code or install dependencies at build time: `.:/app` and a named `/app/node_modules` volume are mounted by Docker Compose, and `local-entrypoint.sh` runs `npm install` on start. Build it with `--target local`.

**`builder`** — builds on `base`, sets `NODE_ENV=development`, adds build-stage system packages, installs all dependencies (including devDependencies) with `npm ci` using bind-mounted manifests and an npm cache mount, copies the source, and runs `npm run build`. The dependency layer is cached until `package.json` or `package-lock.json` change.

**`release`** — starts from `base` (no build tools), creates the non-root `app` user (uid/gid 1001), copies compiled `dist/` and the package manifests from `builder` with `COPY --link`, installs production-only dependencies with `npm ci --omit=dev --ignore-scripts`, and sets `PATH`, OCI labels, healthcheck, entrypoint, and command. It is the last stage, so a plain `docker build .` produces the release image.

Node version is passed as a build `ARG` — it does not appear in `docker inspect` on the final image. The same `NODE_VERSION` value feeds both the Dockerfile and the `mise` tool version.

## entrypoint.sh — what it does

`ENTRYPOINT` is a wrapper script, not the application binary. It runs pre-start tasks (e.g. database migrations, Prisma client generation) and then `exec "$@"` to hand off to `CMD`. This is the correct Docker pattern:

- `ENTRYPOINT ["./entrypoint.sh"]` — always runs, handles setup
- `CMD ["node", "dist/index.js"]` — the actual application, passed as `$@` to the entrypoint

Pre-start tasks are configured via blueprint variables instead of editing the entrypoint directly:

- `PRE_START` — commands for the **release** entrypoint (e.g. migrations)
- `PRE_START_LOCAL` — commands for the **local** entrypoint (e.g. seeding)

```bash
blueprint render setup.bp --template . --output . \
  --var APP_NAME=myapp \
  --var PRE_START="npm run migrate && npx prisma generate" \
  --var PRE_START_LOCAL="npx prisma db seed"
```

This keeps the entrypoint files unchanged, so `blueprint check` never flags them as drift. The `exec` ensures the app process receives signals correctly (PID 1).

## Local target — what it does

The `local` target is a single stage with no build-time dependency install and no application `COPY`. Mount the code and a named `/app/node_modules` volume so dependencies persist across restarts; `local-entrypoint.sh` runs `npm install` on every start (near-instant when nothing changed thanks to the npm cache and the mounted volume).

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
      - node_modules:/app/node_modules
    ports:
      - "3000:3000"
    command: ["npx", "tsx", "watch", "src/index.ts"]

volumes:
  node_modules:
```

## Best practices applied

- `# syntax=docker/dockerfile:1` — enables BuildKit features
- One multi-stage Dockerfile: shared `base` stage, a `local` target for compose, and `release` as the last default stage
- `ARG` for build-time values (Node version, registry) — not leaked into final image
- `--mount=type=bind` for manifest files — no extra layer for dependency installation
- `--mount=type=cache` for npm cache — faster rebuilds
- `COPY --link` in the release stage — fast, cache-friendly layer reuse from the builder
- `npm ci` instead of `npm install` in the build — respects lockfile exactly, fails if lockfile is out of date
- `--omit=dev` in production — devDependencies are not installed in the runtime image
- `--ignore-scripts` in production — prevents postinstall scripts from running (security best practice)
- Multi-stage build — TypeScript is compiled in the builder stage only
- Non-root user with explicit uid/gid 1001 and `--no-create-home`
- `NODE_ENV=production` — enables Node.js production optimizations (faster execution, reduced memory)
- `PATH` includes `node_modules/.bin` — npx-like behavior without the npx overhead
- `HEALTHCHECK` with configurable interval, timeout, start-period, and retries — override per app via `HC_INTERVAL`, `HC_TIMEOUT`, `HC_START_PERIOD`, `HC_RETRIES`
- OCI image labels (`org.opencontainers.image.*`) — fill in `source` and `licenses`
- `.dockerignore` — excludes `node_modules`, `dist`, secrets, editor files, and build artifacts
- `stage: build` / `stage: runtime` on `install` rules — runtime packages go in `base` (local, builder, release); build tools go in `local` and `builder` only
- `ENTRYPOINT` is a shell wrapper (`entrypoint.sh`), not the app binary — runs pre-start tasks configured via `PRE_START`, then `exec "$@"` to hand off to `CMD` with correct signal handling
- `CMD` / `CMD_LOCAL` are the actual application commands — overridable per environment without changing the entrypoint
- `PRE_START` / `PRE_START_LOCAL` variables for pre-start hooks — release and local can differ; no manual edits to entrypoint files, so `blueprint check` never flags drift
- Local entrypoint always syncs dependencies on start — with the npm cache and mounted volume it's near-instant, ensures deps match mounted code
- `wget` for healthcheck — lightweight, available on slim images, no Node.js process needed
