import { createFileRoute } from "@tanstack/react-router";
import { GuidesIndex } from "@/components/GuidePage";
import { GUIDES } from "@/lib/guides-data";
import { SITE_URL } from "@/lib/templates-data";

const TITLE = "Blueprint template guides — elpic/templates";
const DESC =
  "Walkthroughs for Python and Node.js multi-stage Dockerfiles plus CI drift detection with Blueprint templates and reusable GitHub Actions.";

export const Route = createFileRoute("/guides/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/guides` },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/guides` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Blueprint template guides",
              url: `${SITE_URL}/guides`,
              description: DESC,
              isPartOf: { "@type": "WebSite", name: "elpic/templates", url: `${SITE_URL}/` },
            },
            {
              "@type": "ItemList",
              name: "elpic/templates guides",
              numberOfItems: GUIDES.length,
              itemListElement: GUIDES.map((g, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE_URL}/guides/${g.slug}`,
                name: g.title,
              })),
            },
          ],
        }),
      },
    ],
  }),
  component: GuidesIndex,
});
