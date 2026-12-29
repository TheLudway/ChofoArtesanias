import { describe, expect, test } from "bun:test";
import path from "node:path";
import { createProductionHandler } from "../prod-server";
import { StaticCatalogRepository } from "./catalog-repository";
import { getAppConfig, resolveSafeSubpath, servePublicFile } from "./routes";

describe("server routes, config, and SSR seam", () => {
  test("returns default Colombian WhatsApp numbers and production SITE_URL when env vars are unset", () => {
    const cfg = getAppConfig({});
    expect(cfg.siteUrl).toBe("https://chofoartesanias.page");
    expect(cfg.whatsappNumber).toBe("573197386632");
    expect(cfg.whatsappSecondaryNumber).toBe("573124557099");
    expect(cfg.instagramHandle).toBe("chofo_artesanias");
    expect(cfg.catalogPdfUrl).toBe("/catalogo.pdf");
    expect(cfg.googleSiteVerification).toBeUndefined();
  });

  test("respects env overrides for SITE_URL, WhatsApp numbers, and GOOGLE_SITE_VERIFICATION", () => {
    const cfg = getAppConfig({
      SITE_URL: "https://preview.chofoartesanias.page/",
      WHATSAPP_NUMBER: "573001112233",
      WHATSAPP_SECONDARY_NUMBER: "573009998877",
      GOOGLE_SITE_VERIFICATION: "abc123verify",
    });
    expect(cfg.siteUrl).toBe("https://preview.chofoartesanias.page");
    expect(cfg.whatsappNumber).toBe("573001112233");
    expect(cfg.whatsappSecondaryNumber).toBe("573009998877");
    expect(cfg.googleSiteVerification).toBe("abc123verify");
  });

  test("catalog repository exposes complete catalog with valid product and OG image paths", async () => {
    const repo = new StaticCatalogRepository();
    const catalog = await repo.getCatalog();
    expect(catalog.productos.length).toBe(12);
    expect(catalog.disenosPorEncargo.length).toBe(15);
    expect(catalog.creacionesPersonalizadas.length).toBe(3);

    const publicDir = path.join(process.cwd(), "public");
    expect(
      await Bun.file(path.join(publicDir, "images/og-cover.png")).exists(),
    ).toBe(true);

    for (const p of catalog.productos) {
      expect(
        await Bun.file(path.join(publicDir, p.ogImage.replace(/^\/+/, ""))).exists(),
      ).toBe(true);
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

  test("serves /robots.txt, /sitemap.xml, /llms.txt, and /llms-full.txt", async () => {
    const handler = createProductionHandler(undefined, {
      SITE_URL: "https://chofoartesanias.page",
    });

    const robots = await handler(
      new Request("https://chofoartesanias.page/robots.txt"),
    );
    expect(robots.status).toBe(200);
    expect(robots.headers.get("Content-Type")).toContain("text/plain");
    expect(await robots.text()).toContain(
      "Sitemap: https://chofoartesanias.page/sitemap.xml",
    );

    const sitemap = await handler(
      new Request("https://chofoartesanias.page/sitemap.xml"),
    );
    expect(sitemap.status).toBe(200);
    expect(sitemap.headers.get("Content-Type")).toContain("application/xml");
    expect(await sitemap.text()).toContain(
      "<loc>https://chofoartesanias.page/catalogo/aretes-monstera-f7aaba36</loc>",
    );

    const llms = await handler(
      new Request("https://chofoartesanias.page/llms.txt"),
    );
    expect(llms.status).toBe(200);
    expect(await llms.text()).toContain("# ChofoArtesanías");

    const llmsFull = await handler(
      new Request("https://chofoartesanias.page/llms-full.txt"),
    );
    expect(llmsFull.status).toBe(200);
    expect(await llmsFull.text()).toContain("Gorro Nutria Navideña");
  });

  test("serves /catalogo.pdf with X-Robots-Tag: noindex, nofollow", async () => {
    const handler = createProductionHandler();
    const res = await handler(
      new Request("https://chofoartesanias.page/catalogo.pdf"),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  test("server-renders real HTML, H1, canonical, OG tags, JSON-LD, and verification tag across routes", async () => {
    const handler = createProductionHandler(undefined, {
      SITE_URL: "https://chofoartesanias.page",
      GOOGLE_SITE_VERIFICATION: "verify-token-xyz",
    });

    const productRes = await handler(
      new Request(
        "https://chofoartesanias.page/catalogo/aretes-monstera-f7aaba36",
      ),
    );
    expect(productRes.status).toBe(200);
    const productHtml = await productRes.text();
    expect(productHtml).toContain('<html lang="es-CO">');
    expect(productHtml).toContain("<h1");
    expect(productHtml).toContain("Aretes Monstera");
    expect(productHtml).not.toContain("animate-page-enter");
    expect(productHtml).not.toContain("animate-fade-up");
    expect(productHtml).not.toContain("animate-scrim-in");
    expect(productHtml).toContain(
      '<link rel="canonical" href="https://chofoartesanias.page/catalogo/aretes-monstera-f7aaba36"',
    );
    expect(productHtml).toContain(
      'content="https://chofoartesanias.page/images/og/aretes-monstera-f7aaba36.jpg"',
    );
    expect(productHtml).toContain('"@type":"Product"');
    expect(productHtml).toContain(
      '<meta name="google-site-verification" content="verify-token-xyz"',
    );
    expect(productHtml).toContain('<script id="__CHOFO_STATE__"');

    const catalogFiltered = await handler(
      new Request(
        "https://chofoartesanias.page/catalogo?categoria=aretes-tejidos",
      ),
    );
    expect(catalogFiltered.status).toBe(200);
    const catalogHtml = await catalogFiltered.text();
    expect(catalogHtml).toContain(
      '<link rel="canonical" href="https://chofoartesanias.page/catalogo"',
    );
    expect(catalogHtml).toContain("Catálogo artesanal");

    const faqRes = await handler(
      new Request("https://chofoartesanias.page/preguntas"),
    );
    expect(faqRes.status).toBe(200);
    const faqHtml = await faqRes.text();
    expect(faqHtml).toContain('"@type":"FAQPage"');
    expect(faqHtml).toContain("Preguntas frecuentes");
  });

  test("returns genuine HTTP 404 with noindex on unknown routes and sequential product IDs", async () => {
    const handler = createProductionHandler();

    for (const badPath of [
      "/no-existe",
      "/catalogo/1",
      "/catalogo/aretes-monstera",
    ]) {
      const res = await handler(
        new Request(`https://chofoartesanias.page${badPath}`),
      );
      expect(res.status).toBe(404);
      const html = await res.text();
      expect(html).toContain('<meta name="robots" content="noindex, follow"');
      expect(html).toContain("Página no encontrada");
    }
  });
});
