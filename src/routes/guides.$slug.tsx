import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { GuidePage } from "@/components/GuidePage";
import { getGuide } from "@/lib/guides-data";
import { SITE_URL } from "@/lib/templates-data";

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => {
    const guide = getGuide(params.slug);
    if (!guide) throw notFound();
    return { guide };
  },
  head: ({ loaderData }) => {
    const guide = loaderData?.guide;
    if (!guide) return {};
    const title = guide.metaTitle;
    const desc = guide.description;
    const url = `${SITE_URL}/guides/${guide.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "TechArticle",
                headline: title,
                description: desc,
                url,
                mainEntityOfPage: url,
                dateModified: guide.updated,
                isPartOf: { "@type": "WebSite", name: "elpic/templates", url: `${SITE_URL}/` },
                author: { "@type": "Organization", name: "elpic", url: "https://github.com/elpic" },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                  { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
                  { "@type": "ListItem", position: 3, name: guide.title, item: url },
                ],
              },
              {
                "@type": "FAQPage",
                mainEntity: guide.faq.map((item) => ({
                  "@type": "Question",
                  name: item.q,
                  acceptedAnswer: { "@type": "Answer", text: item.a },
                })),
              },
            ],
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="text-center">
        <h1 className="text-4xl font-semibold">Guide not found</h1>
        <p className="mt-2 text-muted-foreground">That guide doesn't exist.</p>
        <Link
          to="/guides/"
          className="mt-6 inline-flex items-center gap-2 text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> All guides
        </Link>
      </div>
    </div>
  ),
  component: function GuideRoute() {
    const { guide } = Route.useLoaderData() as { guide: NonNullable<ReturnType<typeof getGuide>> };
    return <GuidePage guide={guide} />;
  },
});
