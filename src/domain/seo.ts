import { FAQS, FOUNDERS, ORDER_STEPS } from "../data/content";
import { buildProductPath, type RouteMatch } from "./router";
import type { AppConfig, CatalogData, Producto } from "./types";
import { formatCop, sanitizeWhatsappNumber } from "./whatsapp";

export interface PageSeo {
  status: 200 | 404;
  title: string;
  description: string;
  canonicalUrl: string | null;
  robots: string;
  ogType: "website" | "product";
  ogImage: string;
  jsonLd: {
    "@context": "https://schema.org";
    "@graph": Record<string, unknown>[];
  };
}

export function normalizeSiteUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  return trimmed || "https://chofoartesanias.page";
}

export function absoluteUrl(siteUrl: string, pathname: string): string {
  const base = normalizeSiteUrl(siteUrl);
  if (pathname === "/" || pathname === "") return `${base}/`;
  return `${base}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

function buildBreadcrumb(
  siteUrl: string,
  items: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(siteUrl, item.path),
    })),
  };
}

function buildOrganizationNode(
  siteUrl: string,
  config: AppConfig,
): Record<string, unknown> {
  const waDigits = sanitizeWhatsappNumber(config.whatsappNumber);
  return {
    "@type": "OnlineStore",
    "@id": `${siteUrl}/#organization`,
    name: "ChofoArtesanías",
    slogan: "Detalles que nacen del corazón",
    description:
      "Emprendimiento artesanal colombiano de mamá e hija (Elsa y Sofía) especializado en aretes tejidos, gorros en lana hipoalergénica, bufandas y creaciones personalizadas en croché, miyuki y porcelanicrón.",
    url: `${siteUrl}/`,
    logo: absoluteUrl(siteUrl, "/images/logo.webp"),
    image: absoluteUrl(siteUrl, "/images/og-cover.png"),
    sameAs: [`https://instagram.com/${config.instagramHandle}`],
    areaServed: {
      "@type": "Country",
      name: "Colombia",
    },
    currenciesAccepted: "COP",
    paymentAccepted: "Nequi, Bre-B",
    founder: FOUNDERS.map((f) => ({
      "@type": "Person",
      name: f.name,
      jobTitle: f.role,
      ...(f.linkedinUrl ? { sameAs: [f.linkedinUrl] } : {}),
    })),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: `+${waDigits}`,
      availableLanguage: ["Spanish"],
      areaServed: "CO",
    },
  };
}

function buildProductNode(
  siteUrl: string,
  producto: Producto,
  catalog: CatalogData,
): Record<string, unknown> {
  const productUrl = absoluteUrl(siteUrl, buildProductPath(producto));
  const categoriaNombre =
    catalog.categorias.find((c) => c.id === producto.categoria)?.nombre ??
    producto.categoria;

  const node: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${productUrl}#product`,
    sku: producto.slug,
    name: producto.nombre,
    description: producto.descripcion,
    category: categoriaNombre,
    material: producto.materiales ?? producto.tecnica,
    image: [
      absoluteUrl(siteUrl, producto.ogImage),
      ...producto.imagenes.map((img) => absoluteUrl(siteUrl, img)),
    ],
    url: productUrl,
    brand: {
      "@type": "Brand",
      name: "ChofoArtesanías",
    },
  };

  if (producto.variantes && producto.variantes.length > 0) {
    const prices = producto.variantes.map((v) => v.precioCop);
    node.offers = {
      "@type": "AggregateOffer",
      url: productUrl,
      priceCurrency: "COP",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: producto.variantes.length,
      availability: "https://schema.org/MadeToOrder",
      offers: producto.variantes.map((v) => ({
        "@type": "Offer",
        name: `${producto.nombre} (${v.nombre})`,
        priceCurrency: "COP",
        price: v.precioCop,
        availability: "https://schema.org/MadeToOrder",
        url: productUrl,
      })),
    };
  } else if (producto.precioCop !== null) {
    node.offers = {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "COP",
      price: producto.precioCop,
      availability: "https://schema.org/MadeToOrder",
      seller: {
        "@id": `${siteUrl}/#organization`,
      },
    };
  }

  return node;
}

export function buildPageSeo(
  match: RouteMatch,
  catalog: CatalogData,
  config: AppConfig,
): PageSeo {
  const siteUrl = normalizeSiteUrl(config.siteUrl);
  const defaultOgImage = absoluteUrl(siteUrl, "/images/og-cover.png");

  if (match.type === "not-found") {
    return {
      status: 404,
      title: "Página no encontrada — ChofoArtesanías",
      description:
        "La página que buscas no existe en ChofoArtesanías. Explora nuestro catálogo de aretes tejidos, gorros, bufandas y artesanías personalizadas hechas a mano en Colombia.",
      canonicalUrl: null,
      robots: "noindex, follow",
      ogType: "website",
      ogImage: defaultOgImage,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            name: "Página no encontrada — ChofoArtesanías",
          },
        ],
      },
    };
  }

  if (match.type === "product") {
    const producto = match.producto;
    const productPath = buildProductPath(producto);
    const canonicalUrl = absoluteUrl(siteUrl, productPath);
    const categoriaNombre =
      catalog.categorias.find((c) => c.id === producto.categoria)?.nombre ??
      producto.categoria;
    const priceHint =
      producto.variantes && producto.variantes.length > 0
        ? ` Desde ${formatCop(Math.min(...producto.variantes.map((v) => v.precioCop)))}.`
        : producto.precioCop !== null
          ? ` Valor base ${formatCop(producto.precioCop)}.`
          : " Elaboración por encargo (cotiza por WhatsApp).";

    return {
      status: 200,
      title: `${producto.nombre} (${categoriaNombre}) — ChofoArtesanías`,
      description: `${producto.descripcion}${priceHint} Hecho a mano en Colombia; pide por WhatsApp y paga con Nequi o Bre-B.`,
      canonicalUrl,
      robots: "index, follow",
      ogType: "product",
      ogImage: absoluteUrl(siteUrl, producto.ogImage),
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          buildProductNode(siteUrl, producto, catalog),
          buildBreadcrumb(siteUrl, [
            { name: "Inicio", path: "/" },
            { name: "Catálogo", path: "/catalogo" },
            { name: producto.nombre, path: productPath },
          ]),
        ],
      },
    };
  }

  const route = match.route;
  const canonicalUrl = absoluteUrl(siteUrl, route.path);

  switch (route.path) {
    case "/":
      return {
        status: 200,
        title: route.title,
        description:
          "Aretes tejidos en croché, gorros en lana hipoalergénica, bufandas por encargo y artesanías personalizadas hechas a mano en Colombia por Elsa y Sofía. Pedidos por WhatsApp con Nequi y Bre-B.",
        canonicalUrl,
        robots: "index, follow",
        ogType: "website",
        ogImage: defaultOgImage,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            buildOrganizationNode(siteUrl, config),
            {
              "@type": "WebSite",
              "@id": `${siteUrl}/#website`,
              name: "ChofoArtesanías",
              url: `${siteUrl}/`,
              inLanguage: "es-CO",
              publisher: { "@id": `${siteUrl}/#organization` },
            },
          ],
        },
      };

    case "/catalogo":
      return {
        status: 200,
        title: route.title,
        description:
          "Explora nuestro catálogo artesanal en Colombia: aretes tejidos en croché, gorros en lana hipoalergénica (adulto, niño y bebé) y bufandas por encargo. Personaliza colores y pide por WhatsApp.",
        canonicalUrl,
        robots: "index, follow",
        ogType: "website",
        ogImage: defaultOgImage,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Catálogo — ChofoArtesanías",
              url: canonicalUrl,
              inLanguage: "es-CO",
            },
            {
              "@type": "ItemList",
              name: "Catálogo de productos tejidos",
              numberOfItems: catalog.productos.length,
              itemListElement: catalog.productos.map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: p.nombre,
                url: absoluteUrl(siteUrl, buildProductPath(p)),
              })),
            },
            buildBreadcrumb(siteUrl, [
              { name: "Inicio", path: "/" },
              { name: "Catálogo", path: "/catalogo" },
            ]),
          ],
        },
      };

    case "/personalizadas":
      return {
        status: 200,
        title: route.title,
        description:
          "Cotiza creaciones personalizadas hechas a mano en croché, miyuki, porcelanicrón y pintura artesanal en Colombia. Trabajamos con anticipo del 50 % y envíos a todo el país.",
        canonicalUrl,
        robots: "index, follow",
        ogType: "website",
        ogImage: defaultOgImage,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: "Creaciones Personalizadas — ChofoArtesanías",
              url: canonicalUrl,
              inLanguage: "es-CO",
              description:
                "Creaciones personalizadas hechas a mano bajo cotización por WhatsApp con anticipo del 50 %.",
            },
            buildBreadcrumb(siteUrl, [
              { name: "Inicio", path: "/" },
              { name: "Creaciones Personalizadas", path: "/personalizadas" },
            ]),
          ],
        },
      };

    case "/como-pedir":
      return {
        status: 200,
        title: route.title,
        description:
          "Aprende cómo hacer tu pedido en ChofoArtesanías en 4 pasos: arma tu Bolsa de Pedido, escríbenos por WhatsApp, paga por Nequi o Bre-B y recibe por domicilio local o envío nacional en Colombia.",
        canonicalUrl,
        robots: "index, follow",
        ogType: "website",
        ogImage: defaultOgImage,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "HowTo",
              name: "Cómo hacer un pedido en ChofoArtesanías",
              description:
                "Proceso paso a paso para pedir artesanías hechas a mano en Colombia por WhatsApp, pagando con Nequi o Bre-B.",
              inLanguage: "es-CO",
              step: ORDER_STEPS.map((s, idx) => ({
                "@type": "HowToStep",
                position: idx + 1,
                name: s.title,
                text: s.body,
              })),
            },
            buildBreadcrumb(siteUrl, [
              { name: "Inicio", path: "/" },
              { name: "Cómo pedir", path: "/como-pedir" },
            ]),
          ],
        },
      };

    case "/nosotras":
      return {
        status: 200,
        title: route.title,
        description:
          "Conoce a Elsa (mamá, maestra tejedora) y Sofía Ojeda (hija, fundadora e ingeniera ambiental), creadoras de ChofoArtesanías y nuestras técnicas en croché, miyuki y porcelanicrón.",
        canonicalUrl,
        robots: "index, follow",
        ogType: "website",
        ogImage: defaultOgImage,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AboutPage",
              name: "Quiénes somos — ChofoArtesanías",
              url: canonicalUrl,
              inLanguage: "es-CO",
            },
            ...FOUNDERS.map((f) => ({
              "@type": "Person",
              name: f.name,
              jobTitle: f.role,
              description: f.description,
              ...(f.linkedinUrl ? { sameAs: [f.linkedinUrl] } : {}),
              worksFor: { "@id": `${siteUrl}/#organization` },
            })),
            buildBreadcrumb(siteUrl, [
              { name: "Inicio", path: "/" },
              { name: "Quiénes somos", path: "/nosotras" },
            ]),
          ],
        },
      };

    case "/preguntas":
      return {
        status: 200,
        title: route.title,
        description:
          "Resuelve tus dudas sobre pagos con Nequi y Bre-B, Anticipo del 50 % para Creaciones Personalizadas, envíos nacionales y locales en Colombia, y cuidados de la lana hipoalergénica.",
        canonicalUrl,
        robots: "index, follow",
        ogType: "website",
        ogImage: defaultOgImage,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "FAQPage",
              inLanguage: "es-CO",
              mainEntity: FAQS.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: item.a,
                },
              })),
            },
            buildBreadcrumb(siteUrl, [
              { name: "Inicio", path: "/" },
              { name: "Preguntas frecuentes", path: "/preguntas" },
            ]),
          ],
        },
      };
  }
}
