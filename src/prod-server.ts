import path from "node:path";
import {
  defaultCatalogRepository,
  type CatalogRepository,
} from "./server/catalog-repository";
import { getAppConfig, servePublicFile } from "./server/routes";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const publicDir = path.join(rootDir, "public");
const port = Number(process.env.PORT ?? 3000);

export function createProductionHandler(
  repository: CatalogRepository = defaultCatalogRepository,
  env: Record<string, string | undefined> = process.env,
) {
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

    if (pathname === "/catalogo.pdf") {
      return servePublicFile(publicDir, "catalogo.pdf", "public, max-age=3600");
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
      const cacheControl = /\.(js|css|map|woff2?)$/i.test(rel)
        ? "public, max-age=31536000, immutable"
        : "public, max-age=3600";
      const distRes = await servePublicFile(distDir, rel, cacheControl);
      if (distRes.status !== 404) {
        return distRes;
      }
      // If a file extension was requested and missing, return 404 instead of index.html
      if (path.extname(rel)) {
        return distRes;
      }
    }

    // SPA fallback to dist/index.html
    return servePublicFile(distDir, "index.html", "no-cache");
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
