export const REPO_URL = "https://github.com/elpic/templates";
export const SITE_URL = "https://templates.getbp.dev";

export type TemplateVar = {
  name: string;
  required: boolean;
  default: string | null;
  description: string;
};

export type TemplateDef = {
  slug: string;
  path: string;
  category: "containers" | "actions";
  subcategory: string | null;
  name: string;
  /** Optional SEO title when the default `${name} — elpic/templates` is too short. */
  metaTitle?: string;
  tagline: string;
  description: string;
  blurb: string;
  files: { name: string; purpose: string }[];
  vars: TemplateVar[];
};

export const TEMPLATES: TemplateDef[] = [
  {
    slug: "containers-python",
    path: "containers/python",
    category: "containers",
    subcategory: null,
    name: "Python Container",
    tagline: "Single multi-stage Dockerfile with local + release targets for Python",
    description:
      "One multi-stage Python Dockerfile with a local target for Docker Compose and a release target as the default stage, rendered from a single blueprint that drives Python version and packages.",
    blurb:
      "Shared base and package manager (uv) stages, local target with a /venv volume and entrypoint-driven uv sync, and a non-root release stage copied with COPY --link.",
    files: [
      { name: "Dockerfile.tmpl", purpose: "Single multi-stage Dockerfile — local target for compose, release target by default" },
      { name: "entrypoint.sh.tmpl", purpose: "Release entrypoint — runs pre-start tasks then execs CMD" },
      { name: "local-entrypoint.sh.tmpl", purpose: "Local entrypoint — syncs deps, runs pre-start tasks, then execs CMD" },
      { name: ".dockerignore.tmpl", purpose: "Excludes venv, cache, secrets, editor files" },
      { name: "setup.bp", purpose: "Blueprint — Python version, packages, variables" },
    ],
    vars: [
      { name: "APP_NAME", required: true, default: null, description: "Python module used as the app command (python -m <APP_NAME>)" },
      { name: "PYTHON_VERSION", required: false, default: "3.12.3", description: "Python version — also used by mise" },
      { name: "REGISTRY", required: false, default: "docker.io", description: "Container registry prefix" },
      { name: "WORKDIR", required: false, default: "/app", description: "Working directory inside the container" },
      { name: "PORT", required: false, default: "8000", description: "Port exposed by the application" },
      { name: "UV_VERSION", required: false, default: "latest", description: "uv version — pin for reproducible builds" },
      { name: "CMD", required: false, default: "python -m <APP_NAME>", description: "Release command" },
      { name: "CMD_LOCAL", required: false, default: "CMD", description: "Local command (e.g. python -m myapp --reload)" },
      { name: "PRE_START", required: false, default: null, description: "Release pre-start commands (e.g. migrations)" },
      { name: "PRE_START_LOCAL", required: false, default: null, description: "Local pre-start commands" },
      { name: "HC_INTERVAL", required: false, default: "30s", description: "Healthcheck interval" },
      { name: "HC_TIMEOUT", required: false, default: "5s", description: "Healthcheck timeout" },
      { name: "HC_START_PERIOD", required: false, default: "120s", description: "Healthcheck startup grace period" },
      { name: "HC_RETRIES", required: false, default: "3", description: "Healthcheck failed attempts before unhealthy" },
    ],
  },
  {
    slug: "containers-typescript",
    path: "containers/typescript",
    category: "containers",
    subcategory: null,
    name: "TypeScript Container",
    tagline: "Single multi-stage Dockerfile with local + release targets for Node.js / TypeScript",
    description:
      "One multi-stage Node.js/TypeScript Dockerfile with a local target for Docker Compose and a release target as the default stage, driven by one blueprint for the Node version and commands.",
    blurb:
      "Shared base stage, local target with a node_modules volume and entrypoint-driven npm install, tsc builder stage, and a non-root release stage with production-only deps.",
    files: [
      { name: "Dockerfile.tmpl", purpose: "Single multi-stage Dockerfile — local target for compose, release target by default" },
      { name: "entrypoint.sh.tmpl", purpose: "Release entrypoint — runs pre-start tasks then execs CMD" },
      { name: "local-entrypoint.sh.tmpl", purpose: "Local entrypoint — syncs deps, runs pre-start tasks, then execs CMD" },
      { name: ".dockerignore.tmpl", purpose: "Excludes node_modules, cache, secrets, editor files" },
      { name: "setup.bp", purpose: "Blueprint — Node version, runtime command, variables" },
    ],
    vars: [
      { name: "APP_NAME", required: true, default: null, description: "Application name used for labels and metadata" },
      { name: "NODE_VERSION", required: false, default: "22.14.0", description: "Node.js version — also used by mise" },
      { name: "REGISTRY", required: false, default: "docker.io", description: "Container registry prefix" },
      { name: "WORKDIR", required: false, default: "/app", description: "Working directory inside the container" },
      { name: "PORT", required: false, default: "3000", description: "Port exposed by the application" },
      { name: "CMD", required: false, default: "node dist/index.js", description: "Release command" },
      { name: "CMD_LOCAL", required: false, default: "CMD (or npx tsx watch src/index.ts)", description: "Local command" },
      { name: "PRE_START", required: false, default: null, description: "Release pre-start commands (e.g. migrations)" },
      { name: "PRE_START_LOCAL", required: false, default: null, description: "Local pre-start commands" },
      { name: "HC_INTERVAL", required: false, default: "30s", description: "Healthcheck interval" },
      { name: "HC_TIMEOUT", required: false, default: "5s", description: "Healthcheck timeout" },
      { name: "HC_START_PERIOD", required: false, default: "120s", description: "Healthcheck startup grace period" },
      { name: "HC_RETRIES", required: false, default: "3", description: "Healthcheck failed attempts before unhealthy" },
    ],
  },
  {
    slug: "actions-github-integration-go",
    path: "actions/github/integration/go",
    category: "actions",
    subcategory: "github",
    name: "Go Integration",
    tagline: "PR integration workflow for Go projects",
    description:
      "GitHub Actions workflow for Go projects that runs on every PR. Test with coverage diff, lint, build artifact, integration tests, and security scan.",
    blurb:
      "Five jobs: test, lint, build, integration, security. Each delegates to an elpic/actions composite step.",
    files: [
      { name: "integration.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "APP_NAME", required: true, default: null, description: "Application name; used in artifact names" },
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that PRs target" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "TEST_TASK", required: false, default: "test:coverage", description: "mise task that runs tests and writes coverage.out" },
      { name: "LINT_TASK", required: false, default: "lint", description: "mise task for the linter" },
      { name: "BUILD_TASK", required: false, default: "build", description: "mise task that builds the binary" },
      { name: "INTEGRATION_TASK", required: false, default: "test:integration", description: "mise task for integration tests" },
      { name: "SECURITY_TASK", required: false, default: "security", description: "mise task for security scans" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Timeout applied to every job" },
      { name: "ACTIONS_VERSION", required: false, default: "v1", description: "Version of elpic/actions composite actions" },
    ],
  },
  {
    slug: "actions-github-integration-node",
    path: "actions/github/integration/node",
    category: "actions",
    subcategory: "github",
    name: "Node Integration",
    tagline: "PR integration workflow for Node.js / TypeScript",
    description:
      "GitHub Actions PR workflow for Node.js/TypeScript: test with coverage, ESLint/Prettier, build artifact, integration tests, and npm audit security scan.",
    blurb:
      "Five jobs: test, lint, build, integration, security. Each delegates to elpic/actions composite steps.",
    files: [
      { name: "integration.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "APP_NAME", required: true, default: null, description: "Application name; used in artifact names" },
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that PRs target" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "TEST_TASK", required: false, default: "test", description: "mise task that runs tests without coverage" },
      { name: "TEST_COVERAGE_TASK", required: false, default: "test:coverage", description: "mise task that runs tests with coverage" },
      { name: "LINT_TASK", required: false, default: "lint", description: "mise task for the linter" },
      { name: "BUILD_TASK", required: false, default: "build", description: "mise task that builds the app" },
      { name: "INTEGRATION_TASK", required: false, default: "test:integration", description: "mise task for integration tests" },
      { name: "SECURITY_TASK", required: false, default: "security", description: "mise task for security scans" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Timeout applied to every job" },
      { name: "ACTIONS_VERSION", required: false, default: "v1", description: "Version of elpic/actions composite actions" },
    ],
  },
  {
    slug: "actions-github-integration-python",
    path: "actions/github/integration/python",
    category: "actions",
    subcategory: "github",
    name: "Python Integration",
    tagline: "PR integration workflow for Python projects",
    description:
      "GitHub Actions PR workflow for Python: pytest with coverage diff comment, ruff + mypy lint, integration tests, and bandit + safety security scan.",
    blurb:
      "Coverage read from coverage.xml — produce it with pytest --cov --cov-report=xml.",
    files: [
      { name: "integration.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that PRs target" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "TEST_TASK", required: false, default: "test", description: "mise task that runs tests without coverage" },
      { name: "TEST_COVERAGE_TASK", required: false, default: "test:coverage", description: "mise task that runs pytest and writes coverage.xml" },
      { name: "LINT_TASK", required: false, default: "lint", description: "mise task for the linter" },
      { name: "INTEGRATION_TASK", required: false, default: "test:integration", description: "mise task for integration tests" },
      { name: "SECURITY_TASK", required: false, default: "security", description: "mise task for the security scan" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Timeout applied to every job" },
      { name: "ACTIONS_VERSION", required: false, default: "v1", description: "Version of elpic/actions composite actions" },
    ],
  },
  {
    slug: "actions-github-integration-tauri",
    path: "actions/github/integration/tauri",
    category: "actions",
    subcategory: "github",
    name: "Tauri Integration",
    tagline: "PR integration workflow for Tauri desktop apps",
    description:
      "GitHub Actions PR workflow for Tauri apps: sets up Node.js, Rust, and Linux Tauri system dependencies, builds the frontend, then runs cargo check, clippy, and tests.",
    blurb:
      "Delegates setup to elpic/actions/integration/tauri/setup and build/check/test to elpic/actions/integration/tauri/build. Configurable Node version, Rust toolchain, and project directory.",
    files: [
      { name: "integration.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that PRs target" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "NODE_VERSION", required: false, default: "22", description: "Node.js version for setup-node" },
      { name: "RUST_VERSION", required: false, default: "stable", description: "Rust toolchain version" },
      { name: "PROJECT_DIRECTORY", required: false, default: ".", description: "Directory containing package.json and src-tauri/" },
      { name: "TIMEOUT_MINUTES", required: false, default: "20", description: "Job timeout (Rust compilation needs more time)" },
      { name: "ACTIONS_VERSION", required: false, default: "v2", description: "Version of elpic/actions composite actions" },
    ],
  },
  {
    slug: "actions-github-delivery-python",
    path: "actions/github/delivery/python",
    category: "actions",
    subcategory: "github",
    name: "Python Package Publish",
    tagline: "Build and publish Python packages to PyPI, GitHub Packages, or JFrog",
    description:
      "GitHub Actions workflow that builds and publishes Python packages to PyPI via Trusted Publishing, GitHub Packages, or JFrog, auto-versioned with Release Please.",
    blurb:
      "Delegates build and publish to elpic/actions/delivery/python composite actions. Switch registries with a single REGISTRY variable.",
    files: [
      { name: "publish.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "APP_NAME", required: true, default: null, description: "Application name; used in artifact names" },
      { name: "PYPI_PROJECT_NAME", required: true, default: null, description: "PyPI project name (used in the published package URL)" },
      { name: "REGISTRY", required: false, default: "pypi", description: "Target registry: pypi, github, or jfrog" },
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that triggers automated publishing" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "BUILD_TASK", required: false, default: "build", description: "mise task that builds the package wheel" },
      { name: "PACKAGE_DIR", required: false, default: "dist", description: "Directory containing built artifacts" },
      { name: "ENVIRONMENT", required: false, default: "pypi", description: "GitHub deployment environment name (defaults to match REGISTRY)" },
      { name: "RELEASE_PLEASE_CONFIG", required: false, default: "release-please-config.json", description: "Path to Release Please config file" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Timeout applied to every job" },
    ],
  },
  {
    slug: "actions-github-delivery-github-release",
    path: "actions/github/delivery/github-release",
    category: "actions",
    subcategory: "github",
    name: "GitHub Release Publish",
    tagline: "Build and create a GitHub Release with artifacts",
    description:
      "GitHub Actions workflow that builds your application and creates a GitHub Release with built artifacts, auto-versioned by Release Please on every push to main.",
    blurb:
      "Delegates build and publish to elpic/actions/delivery/github-release composite actions.",
    files: [
      { name: "publish.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "APP_NAME", required: true, default: null, description: "Application name; used in artifact names" },
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that triggers automated publishing" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "BUILD_TASK", required: false, default: "build", description: "mise task that builds the app" },
      { name: "BUILD_OUTPUT", required: false, default: "dist", description: "Directory containing the built output" },
      { name: "RELEASE_PLEASE_CONFIG", required: false, default: "release-please-config.json", description: "Path to Release Please config file" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Timeout applied to every job" },
    ],
  },
  {
    slug: "actions-github-delivery-docker",
    path: "actions/github/delivery/docker",
    category: "actions",
    subcategory: "github",
    name: "Docker Publish",
    tagline: "Build and push a Docker image to a container registry",
    description:
      "GitHub Actions workflow that logs in to a container registry, builds a Dockerfile, and pushes the image with generated OCI tags on every push to main.",
    blurb:
      "Delegates login to docker/login-action and build/push to elpic/actions/delivery/docker/publish. Works with GHCR by default; override the login variables for Docker Hub or other registries.",
    files: [
      { name: "publish.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "APP_NAME", required: true, default: null, description: "Application/image name; used in image tags" },
      { name: "REGISTRY", required: true, default: null, description: "Image registry prefix including namespace (e.g. ghcr.io/myorg)" },
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that triggers publishing" },
      { name: "LOGIN_REGISTRY", required: false, default: "ghcr.io", description: "Registry host passed to docker/login-action (ghcr.io, docker.io)" },
      { name: "REGISTRY_USERNAME", required: false, default: "${{ github.actor }}", description: "Registry login username" },
      { name: "REGISTRY_PASSWORD", required: false, default: "${{ secrets.GITHUB_TOKEN }}", description: "Registry login token/password" },
      { name: "DOCKERFILE", required: false, default: "Dockerfile", description: "Path to the Dockerfile" },
      { name: "BUILD_CONTEXT", required: false, default: ".", description: "Docker build context directory" },
      { name: "BUILD_TASK", required: false, default: null, description: "Optional mise task to run before the image build" },
      { name: "ADDITIONAL_TAGS", required: false, default: null, description: "Comma-separated extra image tags (e.g. v1.0.0,stable)" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Job timeout" },
      { name: "ACTIONS_VERSION", required: false, default: "v2", description: "Version of elpic/actions composite actions" },
    ],
  },
  {
    slug: "actions-github-delivery-pages",
    path: "actions/github/delivery/pages",
    category: "actions",
    subcategory: "github",
    name: "GitHub Pages Publish",
    tagline: "Build a static site and deploy it to GitHub Pages",
    description:
      "GitHub Actions workflow that builds a static site and deploys it to GitHub Pages on every push to main, with automatic base path derivation for project sites.",
    blurb:
      "Delegates checkout, Pages configuration, setup, build, artifact upload, and deployment to elpic/actions/delivery/pages/publish.",
    files: [
      { name: "publish.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "BUILD_COMMAND", required: true, default: null, description: "Command that builds the static site (e.g. bun run build)" },
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that triggers deployment" },
      { name: "SETUP_COMMAND", required: false, default: null, description: "Command to run before the build (e.g. npm ci, bun install --frozen-lockfile)" },
      { name: "OUTPUT_DIRECTORY", required: false, default: "dist", description: "Directory containing the built static files" },
      { name: "BASE_PATH", required: false, default: null, description: "Base path override; empty derives /<repo-name>" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Job timeout" },
      { name: "ACTIONS_VERSION", required: false, default: "v2", description: "Version of elpic/actions composite actions" },
    ],
  },
  {
    slug: "actions-github-drift-check",
    path: "actions/github/drift-check",
    category: "actions",
    subcategory: "github",
    name: "Drift Check",
    metaTitle: "Drift Check — Blueprint drift check | elpic/templates",
    tagline: "Detect drift between templates and their rendered files on every PR",
    description:
      "GitHub Actions workflow that runs blueprint check on pull requests to detect drift between templates and rendered files, with multiple checks per workflow.",
    blurb:
      "Delegates to elpic/actions/github/drift-check composite action — no inline checkout, install, or comment management. One workflow can check many blueprints at once.",
    files: [
      { name: "drift-check.yml.tmpl", purpose: "Workflow template" },
      { name: "setup.bp", purpose: "Blueprint declaring variables" },
    ],
    vars: [
      { name: "CHECKS", required: true, default: null, description: `JSON array of drift checks: [{"file":"...","template":"...","against":"..."}]` },
      { name: "MAIN_BRANCH", required: false, default: "main", description: "Branch that PRs target" },
      { name: "RUNNER", required: false, default: "ubuntu-latest", description: "GitHub Actions runner image" },
      { name: "TIMEOUT_MINUTES", required: false, default: "10", description: "Job timeout" },
    ],
  },
];

export function getTemplate(slug: string): TemplateDef | undefined {
  return TEMPLATES.find((t) => t.slug === slug);
}

export function templateRepoUrl(t: TemplateDef): string {
  return `${REPO_URL}/tree/main/${t.path}`;
}

export function templateShorthand(t: TemplateDef): string {
  return `@github:elpic/templates@main:${t.path}`;
}
