import { describe, expect, test } from "bun:test";
import { CATALOG_DATA } from "../data/catalog";
import { FAQS } from "../data/content";
import type { AppConfig } from "../domain/types";
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
} from "./discovery";

const CONFIG: AppConfig = {
  siteUrl: "https://chofoartesanias.page",
  whatsappNumber: "573197386632",
  whatsappSecondaryNumber: "573124557099",
  instagramHandle: "chofo_artesanias",
  catalogPdfUrl: "/catalogo.pdf",
};

describe("crawler and AI discovery seam", () => {
  test("robots.txt allows all bots on public pages and disallows /api/ and /health", () => {
    const robots = buildRobotsTxt("https://chofoartesanias.page/");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /api/");
    expect(robots).toContain("Disallow: /health");
    expect(robots).toContain("Sitemap: https://chofoartesanias.page/sitemap.xml");
    expect(robots).not.toContain("User-agent: GPTBot");
  });

  test("sitemap.xml lists all 6 static routes and all 12 hashed product URLs without PDF or query strings", () => {
    const xml = buildSitemapXml("https://chofoartesanias.page", CATALOG_DATA);
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain("<loc>https://chofoartesanias.page/</loc>");
    expect(xml).toContain("<loc>https://chofoartesanias.page/catalogo</loc>");
    expect(xml).toContain(
      "<loc>https://chofoartesanias.page/catalogo/aretes-monstera-f7aaba36</loc>",
    );
    expect(xml).toContain(
      "<loc>https://chofoartesanias.page/catalogo/bufanda-tejida-encargo-3564dd5e</loc>",
    );
    expect(xml).not.toContain("catalogo.pdf");
    expect(xml).not.toContain("?categoria=");

    const locMatches = xml.match(/<loc>/g) ?? [];
    expect(locMatches.length).toBe(18);
  });

  test("llms.txt provides concise site summary, canonical links, payment/shipping facts, and contacts", () => {
    const txt = buildLlmsTxt(CATALOG_DATA, CONFIG);
    expect(txt).toContain("# ChofoArtesanías");
    expect(txt).toContain("https://chofoartesanias.page/catalogo");
    expect(txt).toContain("https://chofoartesanias.page/llms-full.txt");
    expect(txt).toContain("Nequi");
    expect(txt).toContain("Bre-B");
    expect(txt).toContain("50 %");
    expect(txt).toContain("319 738 6632");
    expect(txt).toContain("@chofo_artesanias");
  });

  test("llms-full.txt includes full catalog prices, variantes, diseños por encargo, and FAQs", () => {
    const full = buildLlmsFullTxt(CATALOG_DATA, CONFIG);
    expect(full).toContain("Aretes Monstera");
    expect(full).toContain("$25.000 COP");
    expect(full).toContain("Gorro Nutria Navideña");
    expect(full).toContain("Adulto: $65.000 COP");
    expect(full).toContain("Bebé: $35.000 COP");
    expect(full).toContain("Bufanda Tejida por Encargo");
    expect(full).toContain("Por cotizar");
    expect(full).toContain("Girasol");
    expect(full).toContain("Aguacate");
    expect(full).toContain("Alcancías temáticas de aviación");
    for (const faq of FAQS) {
      expect(full).toContain(faq.q);
    }
  });
});
