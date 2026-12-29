import path from "node:path";
import { normalizeSiteUrl } from "../domain/seo";
import type { AppConfig } from "../domain/types";
import {
  defaultCatalogRepository,
  type CatalogRepository,
} from "./catalog-repository";
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
} from "./discovery";

export function getAppConfig(
  env: Record<string, string | undefined> = process.env,
): AppConfig {
  const verification = env.GOOGLE_SITE_VERIFICATION?.trim();
  return {
    siteUrl: normalizeSiteUrl(
      env.SITE_URL?.trim() || "https://chofoartesanias.page",
    ),
    whatsappNumber: env.WHATSAPP_NUMBER?.trim() || "573197386632",
    whatsappSecondaryNumber:
      env.WHATSAPP_SECONDARY_NUMBER?.trim() || "573124557099",
    instagramHandle: "chofo_artesanias",
    catalogPdfUrl: "/catalogo.pdf",
    ...(verification ? { googleSiteVerification: verification } : {}),
  };
}

export function resolveSafeSubpath(
  baseDir: string,
  reqPath: string,
): string | null {
  const decoded = decodeURIComponent(reqPath);
  if (decoded.includes("\0")) return null;
  const normalized = path.normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, "");
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, `.${path.sep}${normalized}`);
  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(resolvedBase + path.sep)
  ) {
    return null;
  }
  return resolvedTarget;
}

export async function servePublicFile(
  publicDir: string,
  reqPath: string,
  cacheControl = "public, max-age=86400",
  extraHeaders?: Record<string, string>,
): Promise<Response> {
  let targetPath: string | null;
  try {
    targetPath = resolveSafeSubpath(publicDir, reqPath);
  } catch {
    return new Response("Bad Request", { status: 400 });
  }
  if (!targetPath) {
    return new Response("Forbidden", { status: 403 });
  }

  const file = Bun.file(targetPath);
  if (!(await file.exists())) {
    return new Response("Not Found", { status: 404 });
  }

  const headers = new Headers();
  if (file.type) {
    headers.set("Content-Type", file.type);
  }
  headers.set("Cache-Control", cacheControl);
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers.set(k, v);
    }
  }

  return new Response(file, { status: 200, headers });
}

function discoveryTextResponse(body: string, contentType: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function createDiscoveryHandlers(
  repository: CatalogRepository = defaultCatalogRepository,
  env: Record<string, string | undefined> = process.env,
) {
  return {
    robotsTxt(): Response {
      const config = getAppConfig(env);
      return discoveryTextResponse(
        buildRobotsTxt(config.siteUrl),
        "text/plain; charset=utf-8",
      );
    },
    async sitemapXml(): Promise<Response> {
      const config = getAppConfig(env);
      const catalog = await repository.getCatalog();
      return discoveryTextResponse(
        buildSitemapXml(config.siteUrl, catalog),
        "application/xml; charset=utf-8",
      );
    },
    async llmsTxt(): Promise<Response> {
      const config = getAppConfig(env);
      const catalog = await repository.getCatalog();
      return discoveryTextResponse(
        buildLlmsTxt(catalog, config),
        "text/plain; charset=utf-8",
      );
    },
    async llmsFullTxt(): Promise<Response> {
      const config = getAppConfig(env);
      const catalog = await repository.getCatalog();
      return discoveryTextResponse(
        buildLlmsFullTxt(catalog, config),
        "text/plain; charset=utf-8",
      );
    },
  };
}

export function createServerRoutes(
  repository: CatalogRepository = defaultCatalogRepository,
  env: Record<string, string | undefined> = process.env,
) {
  const discovery = createDiscoveryHandlers(repository, env);
  return {
    "/health": {
      GET() {
        return Response.json({
          status: "ok",
          timestamp: new Date().toISOString(),
        });
      },
    },
    "/api/config": {
      GET() {
        return Response.json(getAppConfig(env));
      },
    },
    "/api/catalog": {
      async GET() {
        const catalog = await repository.getCatalog();
        return Response.json(catalog);
      },
    },
    "/robots.txt": {
      GET() {
        return discovery.robotsTxt();
      },
    },
    "/sitemap.xml": {
      GET() {
        return discovery.sitemapXml();
      },
    },
    "/llms.txt": {
      GET() {
        return discovery.llmsTxt();
      },
    },
    "/llms-full.txt": {
      GET() {
        return discovery.llmsFullTxt();
      },
    },
  };
}
