import type { TemplateDef } from "@/lib/templates-data";
import { templateShorthand } from "@/lib/templates-data";

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * Shared FAQ copy for template pages. Rendered both as visible content and as
 * FAQPage structured data so the two never drift apart.
 */
export function templateFaq(t: TemplateDef): FaqItem[] {
  const shorthand = templateShorthand(t);
  const required = t.vars.filter((v) => v.required).map((v) => v.name);
  const optional = t.vars.filter((v) => !v.required).map((v) => v.name);
  const files = t.files.map((f) => f.name).join(", ");

  const items: FaqItem[] = [
    {
      q: `How do I render ${t.name}?`,
      a: `Run blueprint render with --template ${shorthand} and --var values for the required variables${required.length ? ` (${required.join(", ")})` : " (this template has none)"}. Optional variables${optional.length ? ` such as ${optional.slice(0, 4).join(", ")}` : ""} have defaults you can override. The render command at the top of this page is ready to copy.`,
    },
    {
      q: `How do I keep ${t.name} in sync?`,
      a: "Keep setup.bp next to the rendered files, change versions or variables there, and re-render with blueprint render. Run blueprint check locally or add the Drift Check workflow template to run it on every pull request.",
    },
    {
      q: `What files does the template render?`,
      a: `It renders or declares: ${files}.`,
    },
  ];

  if (t.category === "containers") {
    items.push({
      q: "Can I override versions and image settings?",
      a: `Yes. ${optional.length ? `Variables such as ${optional.join(", ")}` : "Template variables"} can be set in setup.bp or passed with --var at render time, then re-render to update the Dockerfiles.`,
    });
  } else {
    items.push({
      q: "What triggers the generated workflow?",
      a: "GitHub Actions workflow templates run on pull_request or push to MAIN_BRANCH (main by default). Override MAIN_BRANCH, RUNNER, task names, and the actions version through the blueprint variables listed above.",
    });
  }

  return items;
}
