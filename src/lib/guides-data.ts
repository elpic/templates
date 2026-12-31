export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: { label?: string; content: string };
  after?: string[];
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideResource {
  label: string;
  href: string;
  note?: string;
}

export interface GuideDef {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  updated: string;
  sections: GuideSection[];
  faq: GuideFaq[];
  templateSlugs: string[];
  resources?: GuideResource[];
  relatedGuides?: string[];
}

export const GUIDES: GuideDef[] = [
  {
    slug: "python-dockerfile",
    title: "Python Dockerfile with uv: a multi-stage template",
    metaTitle: "Python Dockerfile with uv — multi-stage template guide",
    description:
      "Render a production-ready multi-stage Python Dockerfile with uv, a non-root user, BuildKit cache mounts, and a local compose target from one Blueprint template.",
    intro:
      "The containers/python template produces one multi-stage Dockerfile with a local target for Docker Compose and a release target as the default, plus entrypoints and a .dockerignore from one setup.bp blueprint. Change a version once and re-render instead of editing generated files by hand.",
    updated: "2026-12-31",
    sections: [
      {
        heading: "Render the Python container template",
        paragraphs: [
          "Use blueprint render with the @github shorthand and point --output at your project root. APP_NAME is the only required variable; everything else has a sensible default.",
        ],
        code: {
          label: "terminal",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:containers/python \\
  --output . \\
  --var APP_NAME=myapp`,
        },
        after: [
          "The template renders Dockerfile, entrypoint.sh, local-entrypoint.sh, .dockerignore, and the setup.bp blueprint that declares Python and uv versions. Keep entrypoint.sh and local-entrypoint.sh executable in your project (chmod +x); the Dockerfile does not add the executable bit. Keep setup.bp beside the generated files so you can re-render and drift-check later.",
        ],
      },
      {
        heading: "What the Dockerfile does",
        bullets: [
          "Shared stages: base installs runtime system packages and sets Python env vars and /venv; the package manager (uv) stage adds uv/uvx and container-friendly uv settings.",
          "Local target: build with --target local (or build.target: local in Docker Compose). The stage does not copy code or install deps at build time; mount .:/app and a named /venv volume, and local-entrypoint.sh runs uv sync plus optional PRE_START_LOCAL before exec'ing CMD_LOCAL.",
          "Builder stage: installs build tools, creates /venv, and installs production dependencies with uv using BuildKit cache mounts and bind-mounted lockfiles.",
          "Release stage: the last stage (so a plain docker build produces it) starts from base, creates uid/gid 1001 (app), runs as that non-root user, and copies /venv and the app from builder with COPY --link.",
          "Entrypoint wrapper: entrypoint.sh runs optional PRE_START tasks (migrations, for example) and then execs CMD, which defaults to python -m myapp.",
          "Versions and settings live in setup.bp: PYTHON_VERSION, UV_VERSION, REGISTRY, WORKDIR, PORT, CMD, CMD_LOCAL, and pre-start hooks are declared there.",
        ],
      },
      {
        heading: "Customize variables safely",
        paragraphs: [
          "Pass project overrides at render time or set them in setup.bp. Use CMD for the release command and CMD_LOCAL for the local compose command (for example python -m myapp --reload). Build the local image with --target local and mount .:/app plus a named /venv volume so local-entrypoint.sh can sync dependencies on start.",
        ],
        code: {
          label: "override defaults",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:containers/python \\
  --output . \\
  --var APP_NAME=myapp \\
  --var REGISTRY=ghcr.io \\
  --var PORT=8000`,
        },
      },
      {
        heading: "Keep Dockerfiles in sync with blueprint check",
        paragraphs: [
          "Edit setup.bp instead of the generated files, render again, and run blueprint check in CI. Commit project variables such as APP_NAME in setup.bp so CI can check the files without extra --var flags.",
        ],
        code: {
          label: "terminal",
          content: `blueprint check setup.bp \\
  --template @github:elpic/templates@main:containers/python \\
  --against . \\
  --var APP_NAME=myapp`,
        },
        after: [
          "Pair it with the Drift Check workflow template to run blueprint check on every pull request and post a comment with the exact regenerate command when files drift.",
        ],
      },
    ],
    faq: [
      {
        q: "Does the Python container template use uv?",
        a: "Yes. The package manager (uv) stage adds uv/uvx, the builder stage runs uv sync --frozen --no-install-project --no-editable --no-dev with lockfile bind mounts and a BuildKit uv cache mount, and the release stage copies /venv from the builder.",
      },
      {
        q: "How do I run migrations before the app starts?",
        a: "Set PRE_START in setup.bp for the release entrypoint (for example python manage.py migrate) and PRE_START_LOCAL for the local entrypoint. entrypoint.sh and local-entrypoint.sh run them before exec'ing CMD (release) or CMD_LOCAL (local).",
      },
      {
        q: "How do I change the Python version?",
        a: "Update PYTHON_VERSION in setup.bp and re-render. blueprint check will flag the rendered Dockerfile if it still carries the old version.",
      },
      {
        q: "How do I run the local/dev target?",
        a: "Build the local stage with --target local (set build.target: local in Docker Compose), mount .:/app and a named volume at /venv, and run local-entrypoint.sh. It runs uv sync and optional PRE_START_LOCAL, then execs CMD_LOCAL.",
      },
    ],
    templateSlugs: ["containers-python"],
    resources: [
      {
        label: "Python Container template page",
        href: "https://templates.getbp.dev/templates/containers-python",
        note: "Variables, files, and the copy-ready render command.",
      },
      {
        label: "Drift Check workflow template",
        href: "https://templates.getbp.dev/templates/actions-github-drift-check",
        note: "Run blueprint check on every pull request.",
      },
      {
        label: "Blueprint documentation",
        href: "https://getbp.dev/",
        note: "Install blueprint and learn the setup.bp syntax.",
      },
    ],
    relatedGuides: ["node-dockerfile", "prevent-drift-ci"],
  },
  {
    slug: "node-dockerfile",
    title: "Node.js and TypeScript Dockerfile: a multi-stage template",
    metaTitle: "Node.js & TypeScript multi-stage Dockerfile template",
    description:
      "Render a single multi-stage Node.js/TypeScript Dockerfile with a non-root release stage, npm ci build cache, a local compose target, and versions from one setup.bp.",
    intro:
      "The containers/typescript template generates one multi-stage Dockerfile with a local target for Docker Compose and a release target as the default, plus entrypoints and a .dockerignore from one setup.bp blueprint. Node version, start commands, and image settings come from the blueprint.",
    updated: "2026-12-31",
    sections: [
      {
        heading: "Render the TypeScript container template",
        paragraphs: [
          "Render the template into your project root with the GitHub shorthand. APP_NAME is required; NODE_VERSION, REGISTRY, WORKDIR, PORT, and CMD have defaults.",
        ],
        code: {
          label: "terminal",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:containers/typescript \\
  --output . \\
  --var APP_NAME=myapp`,
        },
        after: [
          "The template writes Dockerfile, entrypoint.sh, local-entrypoint.sh, .dockerignore, and setup.bp, which declares the Node.js version used by the image. Keep entrypoint.sh and local-entrypoint.sh executable in your project (chmod +x); the Dockerfile does not add the executable bit.",
        ],
      },
      {
        heading: "What the Dockerfile does",
        bullets: [
          "Shared base stage: Node slim with runtime system packages, WORKDIR, and EXPOSE; every later stage starts from here.",
          "Local target: build with --target local (or build.target: local in Docker Compose). The stage does not copy code or install deps at build time; mount .:/app and a named node_modules volume, and local-entrypoint.sh runs npm install plus optional PRE_START_LOCAL before exec'ing CMD_LOCAL.",
          "Builder stage: sets NODE_ENV=development, installs all dependencies with npm ci using bind-mounted manifests and a BuildKit npm cache mount, copies the source, and runs npm run build to compile TypeScript into dist.",
          "Release stage: the last stage (so a plain docker build produces it) starts from base, creates uid/gid 1001 (app), copies dist and package manifests from builder with COPY --link, installs production dependencies only with npm ci --omit=dev --ignore-scripts, and runs as USER app.",
          "Entrypoint wrapper: entrypoint.sh runs optional PRE_START tasks (for example migrations) and then execs CMD, which defaults to node dist/index.js.",
        ],
      },
      {
        heading: "Change the start command or Node version",
        paragraphs: [
          "Set CMD in setup.bp when your release entrypoint is not dist/index.js, and CMD_LOCAL for the local compose command (for example npx tsx watch src/server.ts), or override variables at render time. NODE_VERSION is passed to the base stage as a build argument.",
        ],
        code: {
          label: "setup.bp overrides",
          content: `var APP_NAME myapp
var NODE_VERSION 22.14.0
var CMD node dist/server.js
var CMD_LOCAL "npx tsx watch src/server.ts"
var PORT 3000`,
        },
        after: [
          "Re-render after editing setup.bp, then run blueprint check to confirm generated files match the blueprint.",
        ],
      },
      {
        heading: "Keep it in sync in CI",
        paragraphs: [
          "Use blueprint check locally or let the Drift Check workflow template run it on every pull request. The workflow installs blueprint, checks each blueprint declared in its CHECKS array, and comments on the PR when a rendered file has drifted.",
        ],
        code: {
          label: "terminal",
          content: `blueprint check setup.bp \\
  --template @github:elpic/templates@main:containers/typescript \\
  --against . \\
  --var APP_NAME=myapp`,
        },
      },
    ],
    faq: [
      {
        q: "Does the release stage install devDependencies?",
        a: "No. The builder stage sets NODE_ENV=development and installs everything needed to compile TypeScript, while the release stage runs npm ci --omit=dev --ignore-scripts so only production dependencies ship in the final image.",
      },
      {
        q: "How do I pin Node.js to a specific version?",
        a: "Set NODE_VERSION in setup.bp (default 22.14.0) and re-render. The value is passed as a build argument to the node:${NODE_VERSION}-slim base stage.",
      },
      {
        q: "How do I change the start command?",
        a: "Set CMD in setup.bp for the release command (for example node dist/server.js) and CMD_LOCAL for the local compose command, or pass --var CMD=... / --var CMD_LOCAL=... when rendering. Defaults are node dist/index.js and npx tsx watch src/index.ts.",
      },
      {
        q: "How do I run the local/dev target?",
        a: "Build the local stage with --target local (set build.target: local in Docker Compose), mount .:/app and a named volume at /app/node_modules, and run local-entrypoint.sh. It runs npm install and optional PRE_START_LOCAL, then execs CMD_LOCAL.",
      },
    ],
    templateSlugs: ["containers-typescript"],
    resources: [
      {
        label: "TypeScript Container template page",
        href: "https://templates.getbp.dev/templates/containers-typescript",
        note: "Variables, files, and the copy-ready render command.",
      },
      {
        label: "Drift Check workflow template",
        href: "https://templates.getbp.dev/templates/actions-github-drift-check",
        note: "Run blueprint check on every pull request.",
      },
      {
        label: "Blueprint documentation",
        href: "https://getbp.dev/",
        note: "Install blueprint and learn the setup.bp syntax.",
      },
    ],
    relatedGuides: ["python-dockerfile", "prevent-drift-ci"],
  },
  {
    slug: "prevent-drift-ci",
    title: "Keep generated files in sync in CI with blueprint check",
    metaTitle: "Prevent generated-file drift in CI with blueprint check",
    description:
      "Detect drift between setup.bp templates and rendered Dockerfiles or workflows on every pull request with blueprint check and the Drift Check action.",
    intro:
      "Rendered files drift when someone edits a generated Dockerfile or workflow by hand instead of changing setup.bp. blueprint check compares template output with the committed files, and the Drift Check workflow runs that check on every pull request.",
    updated: "2026-12-27",
    sections: [
      {
        heading: "What drift is",
        paragraphs: [
          "A rendered file is the output of a template plus variables from setup.bp. If the template or setup.bp changes without re-rendering, or someone edits a generated file directly, the committed file no longer matches the template. That is drift.",
          "Catching it in CI keeps Dockerfiles and GitHub Actions workflows reproducible: the blueprint stays the source of truth and the PR author gets the exact command to regenerate the file.",
        ],
      },
      {
        heading: "Check locally before opening a PR",
        paragraphs: [
          "blueprint check renders the template in memory and compares it with the committed file or directory. It exits 0 when everything matches and exits 1 when files drifted, printing a diff and the fix command.",
        ],
        code: {
          label: "terminal",
          content: `blueprint check setup.bp \\
  --template @github:elpic/templates@main:containers/python \\
  --against . \\
  --var APP_NAME=myapp`,
        },
        after: [
          "For CI, declare project variables such as APP_NAME in setup.bp instead of passing them only as --var flags. The Drift Check action runs blueprint check without extra variable flags.",
        ],
      },
      {
        heading: "Add the Drift Check workflow to a repo",
        paragraphs: [
          "The actions/github/drift-check template renders a pull-request workflow that calls elpic/actions/github/drift-check once per entry in the CHECKS JSON array. Each entry names the blueprint file, the template, and the path to check against.",
        ],
        code: {
          label: "terminal",
          content: `blueprint render setup.bp \\
  --template @github:elpic/templates@main:actions/github/drift-check \\
  --output .github/workflows \\
  --var 'CHECKS=[{"file":"setup.bp","template":"@github:elpic/templates@main:containers/python","against":"."}]'`,
        },
        after: [
          "A single workflow can check several blueprints by adding entries to CHECKS, for example a containers blueprint at the repo root and a workflow blueprint against .github/workflows.",
        ],
      },
      {
        heading: "Add a second check to the same workflow",
        paragraphs: [
          "CHECKS is a JSON array. Each object becomes its own step in the generated workflow, reusing the same action with different inputs.",
        ],
        code: {
          label: "CHECKS with two entries",
          content: `[
  {"file":"setup.bp","template":"@github:elpic/templates@main:containers/python","against":"."},
  {"file":"ci/setup.bp","template":"@github:elpic/templates@main:actions/github/integration/go","against":".github/workflows"}
]`,
        },
      },
      {
        heading: "How the pull-request comment behaves",
        paragraphs: [
          "On a pull request the action checks out the repo, installs blueprint from install.getbp.dev, and runs blueprint check. If anything drifted it posts a comment naming the blueprint file, template, and target, includes the regenerate command, and fails the job.",
          "On later pushes it updates the same comment instead of creating duplicates, and it deletes the comment automatically once drift is resolved. The workflow needs pull-requests: write and contents: read permissions.",
        ],
      },
    ],
    faq: [
      {
        q: "Why does CI need variables in setup.bp?",
        a: "The Drift Check action runs blueprint check with the blueprint file, template, and target only. Put project variables such as APP_NAME in setup.bp so the check reproduces the committed files without extra flags.",
      },
      {
        q: "What happens when drift is fixed?",
        a: "The check passes, the job succeeds, and the previous drift comment is removed automatically from the pull request.",
      },
      {
        q: "Can one workflow check multiple blueprints?",
        a: "Yes. CHECKS is a JSON array and each entry becomes a separate step in the generated workflow, each using elpic/actions/github/drift-check with its own inputs.",
      },
      {
        q: "Do I commit the generated files?",
        a: "Yes. Commit rendered Dockerfiles and workflows alongside setup.bp so blueprint check can compare the template output with the committed files and flag differences.",
      },
    ],
    templateSlugs: ["actions-github-drift-check", "actions-github-integration-go"],
    resources: [
      {
        label: "Drift Check template page",
        href: "https://templates.getbp.dev/templates/actions-github-drift-check",
        note: "Variables and render command for the pull-request workflow.",
      },
      {
        label: "elpic/actions Drift Check",
        href: "https://actions.getbp.dev/actions/github-drift-check/",
        note: "The composite action that runs blueprint check and manages PR comments.",
      },
      {
        label: "Blueprint documentation",
        href: "https://getbp.dev/",
        note: "Install blueprint and learn the setup.bp syntax.",
      },
    ],
    relatedGuides: ["python-dockerfile", "node-dockerfile"],
  },
];

export function getGuide(slug: string): GuideDef | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** Templates that have a dedicated walkthrough page. */
export const GUIDE_BY_TEMPLATE: Record<string, string> = {
  "containers-python": "python-dockerfile",
  "containers-typescript": "node-dockerfile",
  "actions-github-drift-check": "prevent-drift-ci",
};
