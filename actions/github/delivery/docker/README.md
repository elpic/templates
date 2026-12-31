# Docker Publish Workflow

GitHub Actions workflow that builds and pushes a Docker image to a container registry on every push to `MAIN_BRANCH`.

Delegates authentication to `docker/login-action` and build/push to `elpic/actions/delivery/docker/publish`, which uses `utilities/generate-oci-tags` internally.

## Jobs

| Job | Description |
|-----|-------------|
| `publish` | Logs in to the registry, builds the Dockerfile (optionally running a mise pre-build task), and pushes the image with generated tags |

## Generated tags

The `delivery/docker/publish` action generates:

- `{registry}/{app-name}:{short-sha}` — immutable commit tag
- `{registry}/{app-name}:{branch}` — branch name (e.g. `main`)
- `{registry}/{app-name}:latest` — latest
- any extra tags from `ADDITIONAL_TAGS`

## Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `APP_NAME` | yes | — | Application/image name used in tags |
| `REGISTRY` | yes | — | Image registry prefix including namespace (e.g. `ghcr.io/myorg`) |
| `MAIN_BRANCH` | no | `main` | Branch that triggers publishing |
| `LOGIN_REGISTRY` | no | `ghcr.io` | Registry host passed to `docker/login-action` |
| `REGISTRY_USERNAME` | no | `${{ github.actor }}` | Registry login username |
| `REGISTRY_PASSWORD` | no | `${{ secrets.GITHUB_TOKEN }}` | Registry login token/password |
| `DOCKERFILE` | no | `Dockerfile` | Path to the Dockerfile |
| `BUILD_CONTEXT` | no | `.` | Docker build context directory |
| `BUILD_TASK` | no | — | Optional mise task to run before the image build |
| `ADDITIONAL_TAGS` | no | — | Comma-separated extra image tags (e.g. `v1.0.0,stable`) |
| `RUNNER` | no | `ubuntu-latest` | GitHub Actions runner image |
| `TIMEOUT_MINUTES` | no | `10` | Job timeout |
| `ACTIONS_VERSION` | no | `v2` | Version of `elpic/actions` composite actions |

## Usage

### CLI — GitHub Container Registry (GHCR)

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/docker \
  --output .github/workflows \
  --var APP_NAME=myapp \
  --var REGISTRY=ghcr.io/myorg
```

### CLI — Docker Hub

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/docker \
  --output .github/workflows \
  --var APP_NAME=myapp \
  --var REGISTRY=docker.io/myuser \
  --var LOGIN_REGISTRY=docker.io \
  --var REGISTRY_USERNAME=myuser \
  --var 'REGISTRY_PASSWORD=${{ secrets.DOCKER_PASSWORD }}'
```

### With a mise pre-build task

```bash
blueprint render setup.bp \
  --template @github:elpic/templates@main:actions/github/delivery/docker \
  --output .github/workflows \
  --var APP_NAME=myapp \
  --var REGISTRY=ghcr.io/myorg \
  --var BUILD_TASK=build:assets
```

### In another `.bp` file

```bp
template @github:elpic/templates@main:actions/github/delivery/docker
var APP_NAME myapp
var REGISTRY ghcr.io/myorg
```

Then render:

```bash
blueprint render setup.bp --output .github/workflows
```

## Notes

- Default authentication works with GHCR via `GITHUB_TOKEN`; the workflow requests `packages: write`.
- For AWS ECR or other registries with custom authentication steps, replace the login step with the registry-specific login actions from the `elpic/actions/delivery/docker` README.
- Pair this with the `containers/python` or `containers/typescript` template: the release stage is the default Dockerfile stage, so no `--target` is needed.
