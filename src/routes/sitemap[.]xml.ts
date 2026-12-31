import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { TEMPLATES, SITE_URL } from "@/lib/templates-data";
import { GUIDES } from "@/lib/guides-data";

const BASE_URL = SITE_URL;

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/guides", changefreq: "monthly", priority: "0.8" },
          ...GUIDES.map((g) => ({
            path: `/guides/${g.slug}`,
            changefreq: "monthly",
            priority: "0.8",
          })),
          ...TEMPLATES.map((t) => ({
            path: `/templates/${t.slug}`,
            changefreq: "monthly",
            priority: "0.7",
          })),
        ];

        const lastmod = new Date().toISOString().slice(0, 10);
        const urls = entries
          .map(
            (e) =>
              `  <url>\n    <loc>${BASE_URL}${e.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
          )
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
