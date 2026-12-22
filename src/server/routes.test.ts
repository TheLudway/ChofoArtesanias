import { describe, expect, test } from "bun:test";
import path from "node:path";
import { StaticCatalogRepository } from "./catalog-repository";
import {
  getAppConfig,
  resolveSafeSubpath,
  servePublicFile,
} from "./routes";

describe("server routes and config", () => {
  test("returns default Colombian WhatsApp numbers when env vars are unset", () => {
    const cfg = getAppConfig({});
    expect(cfg.whatsappNumber).toBe("573197386632");
    expect(cfg.whatsappSecondaryNumber).toBe("573124557099");
    expect(cfg.instagramHandle).toBe("chofo_artesanias");
    expect(cfg.catalogPdfUrl).toBe("/catalogo.pdf");
  });

  test("respects env overrides for WhatsApp numbers", () => {
    const cfg = getAppConfig({
      WHATSAPP_NUMBER: "573001112233",
      WHATSAPP_SECONDARY_NUMBER: "573009998877",
    });
    expect(cfg.whatsappNumber).toBe("573001112233");
    expect(cfg.whatsappSecondaryNumber).toBe("573009998877");
  });

  test("catalog repository exposes complete catalog with valid image paths", async () => {
    const repo = new StaticCatalogRepository();
    const catalog = await repo.getCatalog();
    expect(catalog.productos.length).toBe(12);
    expect(catalog.disenosPorEncargo.length).toBe(15);
    expect(catalog.creacionesPersonalizadas.length).toBe(3);

    const publicDir = path.join(process.cwd(), "public");
    for (const p of catalog.productos) {
      for (const img of p.imagenes) {
        const exists = await Bun.file(
          path.join(publicDir, img.replace(/^\/+/, "")),
        ).exists();
        expect(exists).toBe(true);
      }
    }
    for (const item of catalog.creacionesPersonalizadas) {
      for (const img of item.imagenes) {
        const exists = await Bun.file(
          path.join(publicDir, img.replace(/^\/+/, "")),
        ).exists();
        expect(exists).toBe(true);
      }
    }
  });

  test("blocks path traversal outside publicDir", async () => {
    const publicDir = path.join(process.cwd(), "public");
    const safe = resolveSafeSubpath(publicDir, "../../etc/passwd");
    expect(safe?.startsWith(path.resolve(publicDir))).toBe(true);

    const res = await servePublicFile(publicDir, "../../etc/passwd");
    expect(res.status).toBe(404);
  });

  test("serves existing optimized logo image", async () => {
    const publicDir = path.join(process.cwd(), "public");
    const res = await servePublicFile(publicDir, "images/logo.webp");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("image/webp");
  });

  test("serves SPA index.html for all client-side subpages", async () => {
    const { createProductionHandler } = await import("../prod-server");
    const handler = createProductionHandler();
    const subpages = [
      "/",
      "/catalogo",
      "/catalogo/",
      "/personalizadas",
      "/como-pedir",
      "/nosotras",
      "/preguntas",
    ];
    for (const routePath of subpages) {
      const res = await handler(
        new Request(`http://localhost:3000${routePath}`),
      );
      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Type")).toContain("text/html");
    }
  });
});
