import { spawn } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "dist/vercel";
const PORT = 8788;
const BASE = `http://127.0.0.1:${PORT}`;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(".output/public", OUT, { recursive: true });

const wrangler = spawn(
  "./node_modules/.bin/wrangler",
  [
    "dev",
    "--config",
    ".output/server/wrangler.json",
    "--port",
    String(PORT),
    "--ip",
    "127.0.0.1",
    "--inspector-port",
    "0",
    "--local",
  ],
  { stdio: "ignore" },
);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("wrangler dev did not start within 60 seconds");
}

async function capture(path, dest) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed with ${res.status}`);
  const body = await res.text();
  writeFileSync(dest, body);
  console.log(`Captured ${dest} (${body.length} bytes)`);
  return body;
}

try {
  await waitForServer();
  await capture("/", join(OUT, "index.html"));
  const sitemap = await capture("/sitemap.xml", join(OUT, "sitemap.xml"));
  // Search Console cached an HTTP error for /sitemap.xml; serve the same
  // urlset at a fresh path plus a sitemap index that points at it.
  writeFileSync(join(OUT, "sitemap-urls.xml"), sitemap);
  writeFileSync(
    join(OUT, "sitemap-index.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>https://templates.getbp.dev/sitemap-urls.xml</loc>\n  </sitemap>\n</sitemapindex>\n`,
  );

  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const loc of locs) {
    const pathname = new URL(loc).pathname;
    if (pathname === "/" || pathname === "/sitemap.xml") continue;
    const clean = pathname.replace(/\/+$/, "");
    const dest = join(OUT, clean.slice(1), "index.html");
    mkdirSync(join(OUT, clean.slice(1)), { recursive: true });
    await capture(pathname, dest);
  }

  // Static 404 fallback matching the app's not-found page.
  try {
    const res = await fetch(`${BASE}/this-page-does-not-exist`);
    const body = await res.text();
    writeFileSync(join(OUT, "404.html"), body);
    console.log(`Captured 404.html (${body.length} bytes)`);
  } catch {
    // leave default 404 handling
  }

  console.log(`Generated ${locs.length} routes in ${OUT}`);
} finally {
  wrangler.kill("SIGTERM");
}
