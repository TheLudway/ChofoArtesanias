import { describe, expect, test } from "bun:test";
import { CATALOG_DATA } from "../data/catalog";
import { FAQS, ORDER_STEPS } from "../data/content";
import { matchRoute } from "./router";
import { buildPageSeo } from "./seo";
import type { AppConfig } from "./types";

const CONFIG: AppConfig = {
  siteUrl: "https://chofoartesanias.page/",
  whatsappNumber: "573197386632",
  whatsappSecondaryNumber: "573124557099",
  instagramHandle: "chofo_artesanias",
  catalogPdfUrl: "/catalogo.pdf",
};

describe("seo metadata and JSON-LD seam", () => {
  test("builds home page metadata with OnlineStore and WebSite JSON-LD", () => {
    const match = matchRoute("/", CATALOG_DATA.productos);
    const seo = buildPageSeo(match, CATALOG_DATA, CONFIG);

    expect(seo.status).toBe(200);
    expect(seo.canonicalUrl).toBe("https://chofoartesanias.page/");
    expect(seo.robots).toBe("index, follow");
    expect(seo.ogType).toBe("website");
    expect(seo.ogImage).toBe("https://chofoartesanias.page/images/og-cover.png");
    expect(seo.description.length).toBeGreaterThan(60);

    const graph = seo.jsonLd["@graph"] as Record<string, unknown>[];
    const store = graph.find((n) => n["@type"] === "OnlineStore");
    const website = graph.find((n) => n["@type"] === "WebSite");
    expect(store).toBeDefined();
    expect(store?.name).toBe("ChofoArtesanías");
    expect(store?.url).toBe("https://chofoartesanias.page/");
    expect(store?.logo).toBe("https://chofoartesanias.page/images/logo.webp");
    expect(store?.sameAs).toEqual(["https://instagram.com/chofo_artesanias"]);
    expect(store?.areaServed).toEqual({
      "@type": "Country",
      name: "Colombia",
    });
    expect(website?.url).toBe("https://chofoartesanias.page/");
  });

  test("canonicalizes filtered /catalogo queries and emits CollectionPage + ItemList", () => {
    const match = matchRoute(
      "/catalogo?categoria=aretes-tejidos&coleccion=naturaleza",
      CATALOG_DATA.productos,
    );
    const seo = buildPageSeo(match, CATALOG_DATA, CONFIG);

    expect(seo.status).toBe(200);
    expect(seo.canonicalUrl).toBe("https://chofoartesanias.page/catalogo");

    const graph = seo.jsonLd["@graph"] as Record<string, unknown>[];
    const list = graph.find((n) => n["@type"] === "ItemList");
    const breadcrumbs = graph.find((n) => n["@type"] === "BreadcrumbList");
    expect(list).toBeDefined();
    expect((list?.itemListElement as unknown[]).length).toBe(12);
    expect(breadcrumbs).toBeDefined();
  });

  test("emits Product + Offer in COP for fixed-price product pages with JPG OG image", () => {
    const match = matchRoute(
      "/catalogo/aretes-monstera-f7aaba36",
      CATALOG_DATA.productos,
    );
    const seo = buildPageSeo(match, CATALOG_DATA, CONFIG);

    expect(seo.status).toBe(200);
    expect(seo.canonicalUrl).toBe(
      "https://chofoartesanias.page/catalogo/aretes-monstera-f7aaba36",
    );
    expect(seo.ogType).toBe("product");
    expect(seo.ogImage).toBe(
      "https://chofoartesanias.page/images/og/aretes-monstera-f7aaba36.jpg",
    );

    const graph = seo.jsonLd["@graph"] as Record<string, unknown>[];
    const product = graph.find((n) => n["@type"] === "Product");
    expect(product?.name).toBe("Aretes Monstera");
    const offers = product?.offers as Record<string, unknown>;
    expect(offers["@type"]).toBe("Offer");
    expect(offers.priceCurrency).toBe("COP");
    expect(offers.price).toBe(25000);
  });

  test("emits AggregateOffer for variant products (Gorros Tejidos)", () => {
    const match = matchRoute(
      "/catalogo/gorro-nutria-navideno-84a02d41",
      CATALOG_DATA.productos,
    );
    const seo = buildPageSeo(match, CATALOG_DATA, CONFIG);

    const graph = seo.jsonLd["@graph"] as Record<string, unknown>[];
    const product = graph.find((n) => n["@type"] === "Product");
    const offers = product?.offers as Record<string, unknown>;
    expect(offers["@type"]).toBe("AggregateOffer");
    expect(offers.priceCurrency).toBe("COP");
    expect(offers.lowPrice).toBe(35000);
    expect(offers.highPrice).toBe(65000);
    expect(offers.offerCount).toBe(3);
  });

  test("omits fake zero price for quote-only products (Bufanda Tejida por Encargo)", () => {
    const match = matchRoute(
      "/catalogo/bufanda-tejida-encargo-3564dd5e",
      CATALOG_DATA.productos,
    );
    const seo = buildPageSeo(match, CATALOG_DATA, CONFIG);

    const graph = seo.jsonLd["@graph"] as Record<string, unknown>[];
    const product = graph.find((n) => n["@type"] === "Product");
    expect(product?.name).toBe("Bufanda Tejida por Encargo");
    const offers = product?.offers as Record<string, unknown> | undefined;
    expect(offers?.price).toBeUndefined();
  });

  test("emits FAQPage on /preguntas, HowTo on /como-pedir, and AboutPage + Person on /nosotras", () => {
    const faqSeo = buildPageSeo(
      matchRoute("/preguntas", CATALOG_DATA.productos),
      CATALOG_DATA,
      CONFIG,
    );
    const faqGraph = faqSeo.jsonLd["@graph"] as Record<string, unknown>[];
    const faqPage = faqGraph.find((n) => n["@type"] === "FAQPage");
    expect((faqPage?.mainEntity as unknown[]).length).toBe(FAQS.length);

    const howToSeo = buildPageSeo(
      matchRoute("/como-pedir", CATALOG_DATA.productos),
      CATALOG_DATA,
      CONFIG,
    );
    const howToGraph = howToSeo.jsonLd["@graph"] as Record<string, unknown>[];
    const howTo = howToGraph.find((n) => n["@type"] === "HowTo");
    expect((howTo?.step as unknown[]).length).toBe(ORDER_STEPS.length);

    const aboutSeo = buildPageSeo(
      matchRoute("/nosotras", CATALOG_DATA.productos),
      CATALOG_DATA,
      CONFIG,
    );
    const aboutGraph = aboutSeo.jsonLd["@graph"] as Record<string, unknown>[];
    const aboutPage = aboutGraph.find((n) => n["@type"] === "AboutPage");
    const sofia = aboutGraph.find(
      (n) => n["@type"] === "Person" && n.name === "Sofía Ojeda",
    );
    const elsa = aboutGraph.find(
      (n) => n["@type"] === "Person" && n.name === "Elsa",
    );
    expect(aboutPage).toBeDefined();
    expect(sofia?.sameAs).toEqual(["https://www.linkedin.com/in/chofojeda/"]);
    expect(elsa).toBeDefined();
  });

  test("returns HTTP 404 and noindex for unknown routes", () => {
    const match = matchRoute("/no-existe", CATALOG_DATA.productos);
    const seo = buildPageSeo(match, CATALOG_DATA, CONFIG);

    expect(seo.status).toBe(404);
    expect(seo.robots).toBe("noindex, follow");
    expect(seo.canonicalUrl).toBeNull();
  });
});
