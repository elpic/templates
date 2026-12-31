# GitHub Actions

Composable GitHub Actions workflow templates.

## Available

| Folder | Description |
|--------|-------------|
| [`integration/go/`](integration/go/) | PR integration — tests with `go tool cover`, lint, build + artifact upload, integration tests, security |
| [`integration/node/`](integration/node/) | PR integration — tests with coverage, lint, build + artifact upload, integration tests, security |
| [`integration/python/`](integration/python/) | PR integration — tests with `pytest` + `coverage.xml`, lint, integration tests, security |
| [`integration/tauri/`](integration/tauri/) | PR integration — Node + Rust setup, frontend build, Rust check/clippy/test |
| [`delivery/python/`](delivery/python/) | Python package publish — builds and publishes to PyPI, GitHub Packages, or JFrog |
| [`delivery/docker/`](delivery/docker/) | Docker publish — builds and pushes an image to GHCR, Docker Hub, or another registry |
| [`delivery/github-release/`](delivery/github-release/) | GitHub Release — builds and creates a release with artifacts and release notes |
| [`delivery/pages/`](delivery/pages/) | GitHub Pages publish — builds a static site and deploys it to GitHub Pages |
| [`drift-check/`](drift-check/) | PR drift check — fails the PR and posts a comment if rendered files are out of sync with their template. Supports multiple blueprints. |

## Usage

```bash
# Go — render into your project
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/integration/go \
  --output .github/workflows \
  --var APP_NAME=myapp

# Node.js — render into your project
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/integration/node \
  --output .github/workflows \
  --var APP_NAME=myapp

# Python — render into your project
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/integration/python \
  --output .github/workflows \
  --var APP_NAME=myapp

# Docker — build and push an image
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/docker \
  --output .github/workflows \
  --var APP_NAME=myapp \
  --var REGISTRY=ghcr.io/myorg

# GitHub Pages — build and deploy a static site
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/pages \
  --output .github/workflows \
  --var BUILD_COMMAND="bun run build" \
  --var SETUP_COMMAND="bun install --frozen-lockfile"
```
