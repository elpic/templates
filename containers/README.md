# Containers

Single-Dockerfile templates for production and local development. Each folder contains:
- A `setup.bp` blueprint — single source of truth for versions and variables
- A `Dockerfile.tmpl` — one multi-stage Dockerfile with a `local` target for compose and a `release` target as the default last stage
- `entrypoint.sh.tmpl` / `local-entrypoint.sh.tmpl` — release and local entrypoints
- `.dockerignore.tmpl` — excludes dependencies, caches, secrets, and editor files
- A `README.md` — variables reference and usage

All templates are rendered with [blueprint](https://github.com/elpic/blueprint):

```bash
blueprint render setup.bp --template . --output . --var APP_NAME=myapp
blueprint check setup.bp --template . --against . --var APP_NAME=myapp
```

Build the local target for Docker Compose, or build the release image with no `--target`:

```bash
docker build --target local -t myapp:local .
docker build -t myapp:latest .
```

## Available Templates

| Template | Language / Stack | Description |
|----------|-----------------|-------------|
| [`python/`](python/) | Python | Single multi-stage Dockerfile — shared base/uv stages, local target with `/venv` volume, release target with non-root user |
| [`typescript/`](typescript/) | TypeScript / Node.js | Single multi-stage Dockerfile — shared base, local target with `node_modules` volume, release target with tsc build stage and production-only deps |
