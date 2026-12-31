# GitHub Pages Publish Workflow

GitHub Actions workflow that builds a static site and deploys it to GitHub Pages on every push to `MAIN_BRANCH`.

Delegates checkout, Pages configuration, setup, build, artifact upload, and deployment to `elpic/actions/delivery/pages/publish`.

## Jobs

| Job | Description |
|-----|-------------|
| `deploy` | Runs the optional setup command, builds the site, uploads the Pages artifact, and deploys to GitHub Pages |

## Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `BUILD_COMMAND` | yes | — | Command that builds the static site (e.g. `bun run build`) |
| `MAIN_BRANCH` | no | `main` | Branch that triggers deployment |
| `SETUP_COMMAND` | no | — | Command to run before the build (e.g. `npm ci`, `bun install --frozen-lockfile`) |
| `OUTPUT_DIRECTORY` | no | `dist` | Directory containing the built static files |
| `BASE_PATH` | no | — | Base path override; when empty the action derives `/<repo-name>` |
| `RUNNER` | no | `ubuntu-latest` | GitHub Actions runner image |
| `TIMEOUT_MINUTES` | no | `10` | Job timeout |
| `ACTIONS_VERSION` | no | `v2` | Version of `elpic/actions` composite actions |

## Usage

### CLI — Vite / TanStack / generic Bun project

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/pages \
  --output .github/workflows \
  --var BUILD_COMMAND="bun run build" \
  --var SETUP_COMMAND="bun install --frozen-lockfile"
```

### CLI — npm project

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/pages \
  --output .github/workflows \
  --var BUILD_COMMAND="npm run build" \
  --var SETUP_COMMAND="npm ci" \
  --var OUTPUT_DIRECTORY=dist
```

### With a custom base path

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/pages \
  --output .github/workflows \
  --var BUILD_COMMAND="bun run build" \
  --var BASE_PATH=/my-site
```

### In another `.bp` file

```bp
template @github:elpic/templates@main:actions/github/delivery/pages
var BUILD_COMMAND bun run build
var SETUP_COMMAND bun install --frozen-lockfile
```

Then render:

```bash
blueprint render setup.bp --output .github/workflows
```

## Notes

- In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.
- For a user or organization site (`username.github.io`), set `BASE_PATH` to `/` or leave it empty and override for your domain setup as needed; project sites default to `/<repo-name>`.
