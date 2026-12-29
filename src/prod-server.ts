import path from "node:path";
import {
  defaultCatalogRepository,
  type CatalogRepository,
} from "./server/catalog-repository";
import {
  createDiscoveryHandlers,
  getAppConfig,
  servePublicFile,
} from "./server/routes";
import { renderDocumentHtml } from "./server/ssr";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const publicDir = path.join(rootDir, "public");
const port = Number(process.env.PORT ?? 3000);

export function createProductionHandler(
  repository: CatalogRepository = defaultCatalogRepository,
  env: Record<string, string | undefined> = process.env,
) {
  const discovery = createDiscoveryHandlers(repository, env);
  let cachedTemplate: string | null = null;

  async function loadTemplateHtml(): Promise<string> {
    if (cachedTemplate !== null) return cachedTemplate;
    const templateFile = Bun.file(path.join(distDir, "index.html"));
    cachedTemplate = await templateFile.text();
    return cachedTemplate;
  }

  return async function handleRequest(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const pathname = url.pathname;

    if (req.method !== "GET" && req.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (pathname === "/health") {
      return Response.json({
        status: "ok",
        timestamp: new Date().toISOString(),
      });
    }

    if (pathname === "/api/config") {
      return Response.json(getAppConfig(env));
    }

    if (pathname === "/api/catalog") {
      const catalog = await repository.getCatalog();
      return Response.json(catalog);
    }

    if (pathname === "/robots.txt") {
      return discovery.robotsTxt();
    }

    if (pathname === "/sitemap.xml") {
      return discovery.sitemapXml();
    }

    if (pathname === "/llms.txt") {
      return discovery.llmsTxt();
    }

    if (pathname === "/llms-full.txt") {
      return discovery.llmsFullTxt();
    }

    if (pathname === "/catalogo.pdf") {
      return servePublicFile(publicDir, "catalogo.pdf", "public, max-age=3600", {
        "X-Robots-Tag": "noindex, nofollow",
      });
    }

    if (pathname.startsWith("/images/")) {
      return servePublicFile(
        publicDir,
        pathname.replace(/^\/+/, ""),
        "public, max-age=604800",
      );
    }

    // Check pre-built dist asset first
    if (pathname !== "/") {
      const rel = pathname.replace(/^\/+/, "");
      if (rel !== "index.html") {
        const cacheControl = /\.(js|css|map|woff2?)$/i.test(rel)
          ? "public, max-age=31536000, immutable"
          : "public, max-age=3600";
        const distRes = await servePublicFile(distDir, rel, cacheControl);
        if (distRes.status !== 404) {
          return distRes;
        }
        // If a file extension was requested and missing, return 404 instead of SSR HTML
        if (path.extname(rel)) {
          return distRes;
        }
      }
    }

    // Server-side render route HTML with per-route metadata, JSON-LD, and real HTTP status (200 / 404)
    const [templateHtml, catalog] = await Promise.all([
      loadTemplateHtml(),
      repository.getCatalog(),
    ]);
    const config = getAppConfig(env);
    const { status, html } = renderDocumentHtml({
      templateHtml,
      pathname,
      search: url.search,
      catalog,
      config,
    });

    return new Response(html, {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    });
  };
}

if (import.meta.main) {
  const server = Bun.serve({
    hostname: "0.0.0.0",
    port,
    fetch: createProductionHandler(),
  });
  console.log(`ChofoArtesanías production server running at ${server.url}`);
}
