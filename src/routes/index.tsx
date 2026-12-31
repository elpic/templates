import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Container,
  Workflow,
  Github,
  ArrowRight,
  Check,
  Terminal,
  Layers,
  GitBranch,
  Zap,
  FileCode,
  Boxes,
  BookOpen,
  Rocket,
} from "lucide-react";
import { TEMPLATES, REPO_URL, SITE_URL } from "@/lib/templates-data";
import { GUIDES } from "@/lib/guides-data";

const FAQS = [
  {
    q: "What templates are included?",
    a: "Two container stacks (Python with uv and TypeScript/Node.js) plus eight GitHub Actions workflows: three PR integration pipelines for Go, Node.js, and Python, four delivery pipelines (Docker publish, Python package publish, GitHub Release, GitHub Pages), and a drift check workflow.",
  },
  {
    q: "What is the difference between the local and release container targets?",
    a: "Both container templates render one multi-stage Dockerfile. Build with --target local for Docker Compose with dependency volumes and local entrypoints; the default release stage installs production dependencies, runs as a non-root user, includes a healthcheck, and is ready to push to a registry.",
  },
  {
    q: "Which registries and targets can the delivery workflows publish to?",
    a: "Docker Publish logs in to GHCR by default (or Docker Hub and other registries via variables) and pushes OCI-tagged images. Python Package Publish supports PyPI Trusted Publishing, GitHub Packages, and JFrog Artifactory. GitHub Release publishes build artifacts and notes, and GitHub Pages Publish deploys a built static site.",
  },
  {
    q: "Do the workflow templates depend on elpic/actions?",
    a: "Yes. Each workflow delegates checkout, setup, tests, builds, publishing, and PR comments to reusable composite actions from elpic/actions. The actions version is configurable in setup.bp.",
  },
  {
    q: "How do I keep rendered files in sync?",
    a: "Declare versions and variables in setup.bp, render with blueprint render, and run blueprint check in CI or locally. The Drift Check workflow runs blueprint check on every pull request, fails on drift, comments the regenerate command, and removes the comment once resolved.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "elpic/templates - Blueprint templates for containers & CI/CD" },
      {
        name: "description",
        content:
          "Blueprint templates for Dockerfiles and GitHub Actions workflows: Python/TypeScript containers, PR integration, Docker/PyPI/Pages delivery, and drift checks.",
      },
      { property: "og:title", content: "elpic/templates - Blueprint templates" },
      {
        property: "og:description",
        content:
          "Blueprint-rendered Dockerfile and GitHub Actions workflow templates. Reference them with @github: shorthand and re-render on every change.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { name: "twitter:title", content: "elpic/templates - Blueprint templates" },
      {
        name: "twitter:description",
        content: "Blueprint templates for containers and CI/CD workflows.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "elpic/templates",
              url: `${SITE_URL}/`,
              description:
                "Blueprint templates for Dockerfiles and GitHub Actions workflows: containers, PR integration, delivery, and drift checks.",
            },
            {
              "@type": "Organization",
              name: "elpic",
              url: "https://github.com/elpic",
            },
            {
              "@type": "ItemList",
              name: "elpic/templates",
              numberOfItems: TEMPLATES.length,
              itemListElement: TEMPLATES.map((t, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE_URL}/templates/${t.slug}`,
                name: t.name,
              })),
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQS.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ],
        }),
      },
    ],
  }),
  component: Landing,
});

const containerTemplates = TEMPLATES.filter((t) => t.category === "containers");
const actionTemplates = TEMPLATES.filter((t) => t.category === "actions");
const integrationTemplates = actionTemplates.filter((t) => t.path.includes("/integration/"));
const deliveryTemplates = actionTemplates.filter((t) => t.path.includes("/delivery/"));
const driftTemplates = actionTemplates.filter((t) => t.path.includes("/drift-check"));

const templateFamilies: {
  name: string;
  icon: typeof Container;
  blurb: string;
  templates: typeof TEMPLATES;
}[] = [
  {
    name: "Containers",
    icon: Container,
    blurb: "Single multi-stage Dockerfiles with local and release targets",
    templates: containerTemplates,
  },
  {
    name: "PR integration",
    icon: Workflow,
    blurb: "Tests, lint, build, integration tests, and security on pull requests",
    templates: integrationTemplates,
  },
  {
    name: "Delivery",
    icon: Rocket,
    blurb: "Publish containers, packages, releases, and static sites",
    templates: deliveryTemplates,
  },
  {
    name: "Drift check",
    icon: GitBranch,
    blurb: "Fail pull requests when rendered files drift from setup.bp",
    templates: driftTemplates,
  },
];

const features = [
  {
    icon: Container,
    title: "Multi-stage containers",
    body: "Python (uv) and TypeScript (Node.js) ship one multi-stage Dockerfile with local and release targets, non-root runtime, healthchecks, and BuildKit cache mounts.",
  },
  {
    icon: Workflow,
    title: "PR integration workflows",
    body: "Go, Node.js, and Python workflows run tests with coverage diff, lint, build artifacts, integration tests, and security checks on every pull request.",
  },
  {
    icon: Rocket,
    title: "Delivery pipelines",
    body: "Publish Docker images to GHCR or Docker Hub, Python packages to PyPI/GitHub/JFrog, GitHub Releases with artifacts, and static sites to GitHub Pages.",
  },
  {
    icon: GitBranch,
    title: "Drift detection",
    body: "Use blueprint check in CI to catch when a generated Dockerfile or workflow falls out of sync with its blueprint. Comments on the PR explain the diff.",
  },
  {
    icon: Layers,
    title: "One source of truth",
    body: "Versions, commands, registry names, and runtime packages live in setup.bp and flow into Dockerfiles, workflows, and entrypoints automatically.",
  },
  {
    icon: FileCode,
    title: "@github: shorthand",
    body: "Reference templates directly from GitHub. No vendoring, no submodules, just pin a ref and render.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#" className="flex items-center gap-2 font-mono text-sm">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground">
              <Boxes className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <span className="text-foreground">elpic</span>
            <span className="text-muted-foreground">/</span>
            <span className="text-foreground">templates</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
            <a href="#categories" className="transition-colors hover:text-foreground">
              Templates
            </a>
            <a href="#containers" className="transition-colors hover:text-foreground">
              Containers
            </a>
            <a href="#workflows" className="transition-colors hover:text-foreground">
              Workflows
            </a>
            <a href="#guides" className="transition-colors hover:text-foreground">
              Guides
            </a>
            <a href="#usage" className="transition-colors hover:text-foreground">
              Usage
            </a>
            <a href="#drift" className="transition-colors hover:text-foreground">
              Drift check
            </a>
          </nav>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="View elpic/templates on GitHub"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
          >
            <Github className="h-4 w-4" />
            <span className="hidden sm:inline">View on GitHub</span>
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden />
        <div className="absolute inset-0 bg-hero" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-6 pt-24 pb-20 sm:pt-32 sm:pb-28">
          <div className="mx-auto max-w-3xl text-center">
            <a
              href="https://getbp.dev"
              target="_blank"
              rel="noreferrer"
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 font-mono text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              powered by blueprint
            </a>
            <h1 className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
              Blueprint templates, <span className="text-gradient">always in sync.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
              Production-ready Dockerfiles and GitHub Actions workflows for Python, TypeScript, Go,
              Node.js, Docker, PyPI, and GitHub Pages. Declare versions once, render every file, and
              detect drift automatically in CI.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="rounded-full border border-border bg-card/60 px-3 py-1">
                {TEMPLATES.length} templates
              </span>
              <span className="rounded-full border border-border bg-card/60 px-3 py-1">
                {containerTemplates.length} container stacks
              </span>
              <span className="rounded-full border border-border bg-card/60 px-3 py-1">
                {actionTemplates.length} GitHub Actions workflows
              </span>
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-all hover:glow-primary"
              >
                <Github className="h-4 w-4" />
                Browse the repo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card/60 px-5 py-3 text-sm font-medium backdrop-blur transition-colors hover:bg-secondary"
              >
                Explore templates
              </a>
            </div>

            {/* Terminal card */}
            <div className="mx-auto mt-14 max-w-2xl overflow-hidden rounded-xl border border-border bg-card text-left shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
                <span className="h-3 w-3 rounded-full bg-destructive/70" />
                <span className="h-3 w-3 rounded-full bg-chart-3/70" />
                <span className="h-3 w-3 rounded-full bg-primary/70" />
                <span className="ml-3 font-mono text-xs text-muted-foreground">
                  ~/myapp · render template
                </span>
              </div>
              <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed">
                <code
                  dangerouslySetInnerHTML={{
                    __html:
                      '<span class="text-muted-foreground">$</span> <span class="text-foreground">blueprint render setup.bp \\</span>\n' +
                      '    <span class="text-muted-foreground">--template</span> <span class="text-primary">@github:elpic/templates@main:containers/python</span> \\\n' +
                      '    <span class="text-muted-foreground">--output</span> <span class="text-accent">.</span> \\\n' +
                      '    <span class="text-muted-foreground">--var</span> <span class="text-accent">APP_NAME=myapp</span>',
                  }}
                />
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="sr-only">Key features</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary transition-colors group-hover:bg-primary/10">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="categories" className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-widest text-primary">
                / templates
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Every template in one catalog.
              </h2>
              <p className="mt-4 text-muted-foreground">
                {TEMPLATES.length} templates across containers, pull-request integration, delivery
                pipelines, and drift detection. Pick one, render it with blueprint, and keep it
                current on every change.
              </p>
            </div>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              View source <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {templateFamilies.map((family) => (
              <div
                key={family.name}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-primary">
                      <family.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-mono text-lg font-semibold">{family.name}</h3>
                      <p className="text-sm text-muted-foreground">{family.blurb}</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-1 font-mono text-xs text-muted-foreground">
                    {family.templates.length}
                  </span>
                </div>
                <ul className="mt-5 space-y-2">
                  {family.templates.map((t) => (
                    <li key={t.slug}>
                      <Link
                        to="/templates/$slug"
                        params={{ slug: t.slug }}
                        className="group/item flex items-start justify-between gap-3 rounded-md border border-border bg-background/40 px-3 py-2.5 transition-colors hover:border-primary/50"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-xs text-primary">{t.path}</div>
                          <div className="mt-0.5 text-sm font-medium text-foreground/90">
                            {t.name}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">{t.tagline}</div>
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 flex-none text-muted-foreground transition-transform group-hover/item:translate-x-0.5 group-hover/item:text-primary" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Container builds */}
      <section id="containers" className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-primary">
                / container builds
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                One Dockerfile. Local and release targets.
              </h2>
              <p className="mt-4 text-muted-foreground">
                The Python and TypeScript templates render a single multi-stage Dockerfile instead
                of separate dev and production files. Use the local target for Docker Compose and
                ship the default release stage as your production image.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Local target: compose-friendly image with dependency volumes and local entrypoint",
                  "Release stage: production dependencies only, non-root user, healthcheck, OCI labels",
                  "Python uses uv with BuildKit cache mounts; TypeScript uses Node.js and tsc",
                  "Pre-start commands, CMD, ports, registry, and versions all live in setup.bp",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-primary" />
                    <span className="text-foreground/90">{line}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                {containerTemplates.map((t) => (
                  <Link
                    key={t.slug}
                    to="/templates/$slug"
                    params={{ slug: t.slug }}
                    className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:border-primary/50"
                  >
                    {t.name} <ArrowRight className="h-4 w-4" />
                  </Link>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
                <Terminal className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-xs text-muted-foreground">container targets</span>
              </div>
              <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-relaxed">
                <code
                  dangerouslySetInnerHTML={{
                    __html:
                      '<span class="text-muted-foreground"># local target for Docker Compose</span>\n' +
                      '<span class="text-foreground">$ docker build --target local -t myapp:dev .</span>\n' +
                      "\n" +
                      '<span class="text-muted-foreground"># release stage is the default stage</span>\n' +
                      '<span class="text-foreground">$ docker build -t myapp:latest .</span>\n' +
                      "\n" +
                      '<span class="text-muted-foreground"># versions and commands come from setup.bp</span>\n' +
                      '<span class="text-primary">PYTHON_VERSION=3.12.3</span> <span class="text-muted-foreground">·</span> <span class="text-primary">NODE_VERSION=22.14.0</span>',
                  }}
                />
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Workflows */}
      <section id="workflows" className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">/ workflows</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              PR integration and delivery, wired end to end.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every workflow template delegates checkout, setup, tests, builds, and publishing to
              reusable composite actions from{" "}
              <a
                href="https://actions.getbp.dev/"
                className="text-primary underline underline-offset-2 hover:no-underline"
              >
                elpic/actions
              </a>
              . Task names, registries, and the actions version are variables in setup.bp.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-primary">
                  <Workflow className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">PR integration workflows</h3>
                  <p className="text-sm text-muted-foreground">
                    Five parallel checks on every pull request
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Test with coverage comparison against the main branch, run the linter, build and
                upload an artifact, run integration tests, and scan for security issues — for Go,
                Node.js, and Python projects.
              </p>
              <ul className="mt-4 space-y-2">
                {integrationTemplates.map((t) => (
                  <li key={t.slug}>
                    <Link
                      to="/templates/$slug"
                      params={{ slug: t.slug }}
                      className="group/item flex items-center justify-between gap-3 rounded-md border border-border bg-background/40 px-3 py-2 text-sm transition-colors hover:border-primary/50"
                    >
                      <span>
                        <span className="font-mono text-xs text-primary">{t.path}</span>
                        <span className="mx-2 text-muted-foreground">·</span>
                        <span className="text-foreground/90">{t.tagline}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 flex-none text-muted-foreground transition-transform group-hover/item:translate-x-0.5 group-hover/item:text-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-primary">
                  <Rocket className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Delivery workflows</h3>
                  <p className="text-sm text-muted-foreground">Publish on every push to main</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Push OCI-tagged Docker images to GHCR or Docker Hub, publish Python wheels to PyPI
                via Trusted Publishing, GitHub Packages, or JFrog, create GitHub Releases with
                artifacts, and deploy static sites to GitHub Pages.
              </p>
              <ul className="mt-4 space-y-2">
                {deliveryTemplates.map((t) => (
                  <li key={t.slug}>
                    <Link
                      to="/templates/$slug"
                      params={{ slug: t.slug }}
                      className="group/item flex items-center justify-between gap-3 rounded-md border border-border bg-background/40 px-3 py-2 text-sm transition-colors hover:border-primary/50"
                    >
                      <span>
                        <span className="font-mono text-xs text-primary">{t.path}</span>
                        <span className="mx-2 text-muted-foreground">·</span>
                        <span className="text-foreground/90">{t.tagline}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 flex-none text-muted-foreground transition-transform group-hover/item:translate-x-0.5 group-hover/item:text-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Usage */}
      <section id="usage" className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-primary">/ usage</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                One blueprint. Every file in lockstep.
              </h2>
              <p className="mt-4 text-muted-foreground">
                Each template folder contains a{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-sm">
                  setup.bp
                </code>{" "}
                blueprint plus one or more{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-sm">.tmpl</code>{" "}
                files. Variables with defaults can be omitted. Required variables must be passed via{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-sm">--var</code>.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Versions and packages live in setup.bp",
                  "Re-render after a version bump, every file stays consistent",
                  "Reference templates directly from GitHub, no vendoring",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-primary" />
                    <span className="text-foreground/90">{line}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-md border border-border bg-card/60 p-4 font-mono text-xs text-muted-foreground">
                <span className="text-foreground">install:</span>{" "}
                <span className="text-primary">curl -fsSL https://install.getbp.dev | sh</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
                <Terminal className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-xs text-muted-foreground">render & check</span>
              </div>
              <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-relaxed">
                <code
                  dangerouslySetInnerHTML={{
                    __html:
                      '<span class="text-muted-foreground"># render the template into your project</span>\n' +
                      '<span class="text-foreground">blueprint render setup.bp \\</span>\n' +
                      '  <span class="text-muted-foreground">--template</span> <span class="text-primary">.</span> \\\n' +
                      '  <span class="text-muted-foreground">--output</span> <span class="text-accent">.</span> \\\n' +
                      '  <span class="text-muted-foreground">--var</span> <span class="text-accent">APP_NAME=myapp</span>\n' +
                      "\n" +
                      '<span class="text-muted-foreground"># check for drift in CI</span>\n' +
                      '<span class="text-foreground">blueprint check setup.bp \\</span>\n' +
                      '  <span class="text-muted-foreground">--template</span> <span class="text-primary">.</span> \\\n' +
                      '  <span class="text-muted-foreground">--against</span> <span class="text-accent">.</span> \\\n' +
                      '  <span class="text-muted-foreground">--var</span> <span class="text-accent">APP_NAME=myapp</span>',
                  }}
                />
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Guides */}
      <section id="guides" className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-widest text-primary">/ guides</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Walkthroughs for shipping with templates.
              </h2>
              <p className="mt-4 text-muted-foreground">
                Step-by-step guides for multi-stage Dockerfiles and keeping rendered files in sync
                on every pull request.
              </p>
            </div>
            <a
              href="/guides"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              All guides <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                to="/guides/$slug"
                params={{ slug: guide.slug }}
                className="group flex flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary">
                  <BookOpen className="h-3.5 w-3.5" /> guide
                </span>
                <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-foreground">
                  {guide.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {guide.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                  Read guide
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Drift check */}
      <section id="drift" className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            / drift detection
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Catch drift before it ships.
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Pair any template with{" "}
            <Link
              to="/templates/$slug"
              params={{ slug: "actions-github-drift-check" }}
              className="text-primary underline underline-offset-2 hover:no-underline"
            >
              actions/github/drift-check
            </Link>{" "}
            in your repo. On every PR it runs{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-sm">
              blueprint check
            </code>
            , fails the build if rendered files have drifted, and posts a comment explaining what
            changed and how to fix it. The comment auto-removes when drift is resolved.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">/ faq</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Questions, answered.
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <article key={item.q} className="rounded-xl border border-border bg-card p-6">
                <h3 className="text-base font-semibold">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Render the first one in under a minute.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Install blueprint, copy a template, and render. Every variable has a sensible default,
            only required ones need a flag.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-all hover:glow-primary"
            >
              <Github className="h-4 w-4" />
              Open the repo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Sibling projects */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid gap-5 md:grid-cols-2">
            {/* blueprint */}
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 sm:p-10">
              <div
                className="absolute top-0 right-1/4 h-40 w-40 rounded-full bg-primary/5 blur-3xl"
                aria-hidden
              />
              <div className="relative flex flex-col gap-6">
                <div className="mb-1 inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-mono text-xs text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  sibling project
                </div>
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Powered by <span className="text-gradient">blueprint</span>
                  </h3>
                  <p className="mt-3 text-muted-foreground">
                    blueprint is the rendering engine behind these templates. Define variables once,
                    render files everywhere, and catch drift before it ships.
                  </p>
                </div>
                <a
                  href="https://getbp.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex w-fit items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:glow-primary"
                >
                  Visit getbp.dev
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>

            {/* actions */}
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 sm:p-10">
              <div
                className="absolute top-0 right-1/4 h-40 w-40 rounded-full bg-primary/5 blur-3xl"
                aria-hidden
              />
              <div className="relative flex flex-col gap-6">
                <div className="mb-1 inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-mono text-xs text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  sibling project
                </div>
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    <span className="text-gradient">actions</span> workflows
                  </h3>
                  <p className="mt-3 text-muted-foreground">
                    Reusable GitHub Actions composite steps and workflow templates. Integrate,
                    deliver, and publish with zero boilerplate.
                  </p>
                </div>
                <a
                  href="https://actions.getbp.dev/"
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex w-fit items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:glow-primary"
                >
                  Visit elpic/actions
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
          <p className="font-mono">elpic/templates · MIT licensed</p>
          <div className="flex items-center gap-5">
            <a href="/guides" className="transition-colors hover:text-foreground">
              Guides
            </a>
            <a
              href="https://getbp.dev"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              getbp.dev <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              github.com/elpic/templates <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
