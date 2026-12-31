# Tauri Integration Workflow

GitHub Actions workflow that builds a Tauri app's frontend and checks/tests its Rust crate on every pull request.

Delegates environment setup to `elpic/actions/integration/tauri/setup` and the build/check/test steps to `elpic/actions/integration/tauri/build`.

## Jobs

| Job | Description |
|-----|-------------|
| `tauri` | Installs Node.js, Rust, and Linux Tauri system dependencies, then runs `npm ci`, `tsc --noEmit`, `npm run build`, `cargo check`, `cargo clippy -- -D warnings`, and `cargo test` |

## Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MAIN_BRANCH` | no | `main` | Branch that PRs target |
| `RUNNER` | no | `ubuntu-latest` | GitHub Actions runner image |
| `NODE_VERSION` | no | `22` | Node.js version passed to `actions/setup-node` |
| `RUST_VERSION` | no | `stable` | Rust toolchain version |
| `PROJECT_DIRECTORY` | no | `.` | Directory containing `package.json` and `src-tauri/` |
| `TIMEOUT_MINUTES` | no | `20` | Job timeout (Rust compilation needs more than the usual 10 minutes) |
| `ACTIONS_VERSION` | no | `v2` | Version of `elpic/actions` composite actions |

## Assumptions

The build action expects:

- a Node project with `package.json` and `package-lock.json`
- an `npm run build` script that builds the frontend
- a `src-tauri/` directory at `PROJECT_DIRECTORY` containing the Rust crate

## Usage

### CLI — standalone project

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/integration/tauri \
  --output .github/workflows
```

### CLI — monorepo / nested app

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/integration/tauri \
  --output .github/workflows \
  --var PROJECT_DIRECTORY=apps/desktop \
  --var NODE_VERSION=20
```

### In another `.bp` file

```bp
template @github:elpic/templates@main:actions/github/integration/tauri
var NODE_VERSION 22
var RUST_VERSION stable
var PROJECT_DIRECTORY .
```

Then render:

```bash
blueprint render setup.bp --output .github/workflows
```
