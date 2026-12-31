import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Boxes, Check } from "lucide-react";
import { REPO_URL, TEMPLATES, getTemplate, templateShorthand } from "@/lib/templates-data";
import { GUIDES, type GuideDef } from "@/lib/guides-data";

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 font-mono text-sm">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground">
            <Boxes className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span className="text-foreground">elpic</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground">templates</span>
        </Link>
        <div className="flex items-center gap-2">
          <a
            href="/guides"
            className="hidden items-center gap-1.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            <BookOpen className="h-4 w-4" /> Guides
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="View elpic/templates on GitHub"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
          >
            <span className="hidden sm:inline">View on GitHub</span>
            <span className="sm:hidden">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
        <p className="font-mono">elpic/templates · MIT licensed</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <a href="/guides" className="transition-colors hover:text-foreground">
            Guides
          </a>
          <a href="https://actions.getbp.dev/" className="transition-colors hover:text-foreground">
            Actions
          </a>
          <a href="https://getbp.dev/" className="transition-colors hover:text-foreground">
            getbp.dev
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
  );
}

function CodeBlock({ label, content }: { label?: string; content: string }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/40">
      <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-destructive/70" />
        <span className="h-3 w-3 rounded-full bg-chart-3/70" />
        <span className="h-3 w-3 rounded-full bg-primary/70" />
        {label ? (
          <span className="ml-3 font-mono text-xs text-muted-foreground">{label}</span>
        ) : null}
      </div>
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed">
        <code>{content}</code>
      </pre>
    </div>
  );
}

export function GuidesIndex() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-14">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-muted-foreground">
            guides
          </span>
        </div>

        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          Blueprint template guides
        </h1>
        <p className="mt-3 max-w-2xl text-pretty text-lg text-muted-foreground">
          Walkthroughs for turning Blueprint templates into production Dockerfiles and GitHub
          Actions workflows, plus how to keep generated files in sync on every pull request.
        </p>

        <div className="mt-10 grid gap-4">
          {GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              to="/guides/$slug"
              params={{ slug: guide.slug }}
              className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">
                    {guide.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {guide.intro}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-muted-foreground">
                    {guide.templateSlugs.slice(0, 3).map((slug) => {
                      const t = getTemplate(slug);
                      return t ? (
                        <span
                          key={slug}
                          className="rounded border border-border bg-secondary/60 px-2 py-0.5"
                        >
                          {t.path}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
                <ArrowRight className="mt-1 h-5 w-5 flex-none text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">How to use these guides</h2>
          <p className="mt-4 leading-relaxed text-foreground/85">
            Each guide starts with a copy-ready{" "}
            <span className="font-mono text-sm text-foreground">blueprint render</span> command that
            pulls a template with the{" "}
            <span className="font-mono text-sm text-foreground">@github:</span> shorthand and writes
            the result into your repository. Install the Blueprint CLI first, then keep the
            generated files and <span className="font-mono text-sm text-foreground">setup.bp</span>{" "}
            beside each other so every change is rendered from one blueprint instead of hand-edited.
          </p>
          <p className="mt-4 leading-relaxed text-foreground/85">
            After a template is in place, add{" "}
            <span className="font-mono text-sm text-foreground">blueprint check</span> locally or
            the Drift Check workflow in CI. When a version or setting changes, edit{" "}
            <span className="font-mono text-sm text-foreground">setup.bp</span>, re-render, and
            commit the refreshed Dockerfile or workflow. The guides link to the matching template
            page and the related elpic/actions steps for each step.
          </p>
        </section>

        <div className="mt-12 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Pair templates with reusable actions</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The generated workflows call the composite actions in{" "}
            <a
              href="https://actions.getbp.dev/"
              className="text-primary underline underline-offset-2 hover:no-underline"
            >
              elpic/actions
            </a>
            . Browse the action catalog and end-to-end CI guides there, or read the{" "}
            <a
              href="https://getbp.dev/"
              className="text-primary underline underline-offset-2 hover:no-underline"
            >
              Blueprint documentation
            </a>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function GuidePage({ guide }: { guide: GuideDef }) {
  const templates = guide.templateSlugs
    .map((slug) => getTemplate(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const related = (guide.relatedGuides ?? [])
    .map((slug) => GUIDES.find((g) => g.slug === slug))
    .filter((g): g is GuideDef => Boolean(g));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-6 py-14">
        <a
          href="/guides"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All guides
        </a>

        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-muted-foreground">
            guide
          </span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1 text-foreground/90">
            blueprint
          </span>
        </div>

        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-pretty text-lg text-muted-foreground">{guide.intro}</p>
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          Updated {guide.updated} · elpic/templates
        </p>

        {guide.sections.map((section) => (
          <section key={section.heading} className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight">{section.heading}</h2>
            {section.paragraphs?.map((p) => (
              <p key={p} className="mt-4 leading-relaxed text-foreground/85">
                {p}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-4 space-y-2.5">
                {section.bullets.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm text-foreground/85">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-primary" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {section.code ? (
              <CodeBlock label={section.code.label} content={section.code.content} />
            ) : null}
            {section.after?.map((p) => (
              <p key={p} className="mt-4 leading-relaxed text-foreground/85">
                {p}
              </p>
            ))}
          </section>
        ))}

        {templates.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-sm font-mono uppercase tracking-widest text-primary">
              / templates used in this guide
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {templates.map((t) => (
                <Link
                  key={t.slug}
                  to="/templates/$slug"
                  params={{ slug: t.slug }}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-sm text-foreground">{t.name}</div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {t.tagline}
                    </p>
                    <div className="mt-2 truncate font-mono text-[11px] text-muted-foreground">
                      {templateShorthand(t)}
                    </div>
                  </div>
                  <ArrowRight className="mt-0.5 h-4 w-4 flex-none text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {guide.resources && guide.resources.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-sm font-mono uppercase tracking-widest text-primary">
              / related resources
            </h2>
            <div className="mt-4 grid gap-3">
              {guide.resources.map((r) => (
                <a
                  key={r.href}
                  href={r.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <div>
                    <div className="text-sm font-medium text-foreground">{r.label}</div>
                    {r.note ? (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{r.note}</p>
                    ) : null}
                  </div>
                  <ArrowRight className="mt-0.5 h-4 w-4 flex-none text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </a>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">FAQ</h2>
          <div className="mt-5 space-y-5">
            {guide.faq.map((item) => (
              <div key={item.q} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-medium text-foreground">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-sm font-mono uppercase tracking-widest text-primary">
              / keep reading
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((g) => (
                <Link
                  key={g.slug}
                  to="/guides/$slug"
                  params={{ slug: g.slug }}
                  className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <div className="text-sm font-medium text-foreground">{g.title}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{g.description}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-14 rounded-xl border border-border bg-card p-6">
          <div className="font-mono text-xs uppercase tracking-widest text-primary">
            / elpic/actions
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The workflows rendered by these templates call composite actions from elpic/actions —
            reusable steps for integration, delivery, and repo automation.
          </p>
          <a
            href="https://actions.getbp.dev/"
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:glow-primary"
          >
            Visit elpic/actions <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export { TEMPLATES };
