import path from "node:path";
import type { AppConfig } from "../domain/types";
import {
  defaultCatalogRepository,
  type CatalogRepository,
} from "./catalog-repository";

export function getAppConfig(
  env: Record<string, string | undefined> = process.env,
): AppConfig {
  return {
    whatsappNumber: env.WHATSAPP_NUMBER?.trim() || "573197386632",
    whatsappSecondaryNumber:
      env.WHATSAPP_SECONDARY_NUMBER?.trim() || "573124557099",
    instagramHandle: "chofo_artesanias",
    catalogPdfUrl: "/catalogo.pdf",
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

  return new Response(file, { status: 200, headers });
}

export function createApiRoutes(
  repository: CatalogRepository = defaultCatalogRepository,
  env: Record<string, string | undefined> = process.env,
) {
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
  };
}
