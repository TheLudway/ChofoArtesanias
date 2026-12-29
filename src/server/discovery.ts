import { FAQS, FOUNDERS, ORDER_STEPS } from "../data/content";
import { buildProductPath, ROUTES } from "../domain/router";
import { absoluteUrl, normalizeSiteUrl } from "../domain/seo";
import type { AppConfig, CatalogData } from "../domain/types";
import {
  formatColombianPhoneDisplay,
  formatCop,
  formatProductoBasePrice,
  sanitizeWhatsappNumber,
} from "../domain/whatsapp";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildRobotsTxt(siteUrl: string): string {
  const base = normalizeSiteUrl(siteUrl);
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /health",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildSitemapXml(siteUrl: string, catalog: CatalogData): string {
  const entries: { loc: string; changefreq: string; priority: string }[] = [
    ...ROUTES.map((r) => ({
      loc: absoluteUrl(siteUrl, r.path),
      changefreq: r.path === "/" || r.path === "/catalogo" ? "weekly" : "monthly",
      priority:
        r.path === "/"
          ? "1.0"
          : r.path === "/catalogo"
            ? "0.9"
            : "0.7",
    })),
    ...catalog.productos.map((p) => ({
      loc: absoluteUrl(siteUrl, buildProductPath(p)),
      changefreq: "weekly",
      priority: "0.8",
    })),
  ];

  const body = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    body,
    "</urlset>",
    "",
  ].join("\n");
}

export function buildLlmsTxt(catalog: CatalogData, config: AppConfig): string {
  const base = normalizeSiteUrl(config.siteUrl);
  const primaryWa = formatColombianPhoneDisplay(config.whatsappNumber);
  const secondaryWa = formatColombianPhoneDisplay(
    config.whatsappSecondaryNumber,
  );
  const primaryDigits = sanitizeWhatsappNumber(config.whatsappNumber);

  const lines: string[] = [
    "# ChofoArtesanías",
    "",
    "> Detalles que nacen del corazón. Emprendimiento artesanal colombiano de mamá e hija (Elsa y Sofía Ojeda) dedicado a aretes tejidos en croché, gorros en lana hipoalergénica, bufandas por encargo y Creaciones Personalizadas en croché, miyuki y porcelanicrón.",
    "",
    "## Datos clave",
    "",
    "- País / cobertura: Colombia (entregas locales por aplicaciones de domicilio y envíos nacionales por transportadoras; costo asumido por el cliente).",
    "- Moneda: Pesos colombianos (COP).",
    "- Canal de pedidos: WhatsApp (sin pasarela de pagos ni cuentas de usuario).",
    "- Medios de pago: Nequi y Bre-B.",
    "- Creaciones Personalizadas: requieren un Anticipo del 50 % para iniciar elaboración; el saldo restante y el envío se cancelan antes del despacho.",
    `- WhatsApp principal: +57 ${primaryWa} (https://wa.me/${primaryDigits})`,
    `- WhatsApp secundario: +57 ${secondaryWa}`,
    `- Instagram: https://instagram.com/${config.instagramHandle} (@${config.instagramHandle})`,
    `- Versión completa con todo el catálogo y preguntas frecuentes: ${base}/llms-full.txt`,
    "",
    "## Páginas principales",
    "",
    ...ROUTES.map(
      (r) => `- [${r.label}](${absoluteUrl(base, r.path)}): ${r.title}`,
    ),
    "",
    "## Productos destacados en catálogo",
    "",
    ...catalog.productos.map(
      (p) =>
        `- [${p.nombre}](${absoluteUrl(base, buildProductPath(p))}): ${formatProductoBasePrice(p, true)} (${p.tecnica})`,
    ),
    "",
  ];

  return lines.join("\n");
}

export function buildLlmsFullTxt(
  catalog: CatalogData,
  config: AppConfig,
): string {
  const base = normalizeSiteUrl(config.siteUrl);
  const lines: string[] = [
    buildLlmsTxt(catalog, config).trimEnd(),
    "",
    "## Catálogo detallado de Productos",
    "",
  ];

  for (const p of catalog.productos) {
    const catName =
      catalog.categorias.find((c) => c.id === p.categoria)?.nombre ??
      p.categoria;
    const colName = p.coleccion
      ? catalog.colecciones.find((c) => c.id === p.coleccion)?.nombre
      : undefined;
    lines.push(`### ${p.nombre}`);
    lines.push(`- URL: ${absoluteUrl(base, buildProductPath(p))}`);
    lines.push(`- Categoría: ${catName}${colName ? ` · Colección: ${colName}` : ""}`);
    lines.push(`- Técnica: ${p.tecnica}`);
    if (p.materiales) {
      lines.push(`- Materiales: ${p.materiales}`);
    }
    if (p.variantes && p.variantes.length > 0) {
      const variantText = p.variantes
        .map((v) => `${v.nombre}: ${formatCop(v.precioCop)}`)
        .join(" | ");
      lines.push(`- Variantes y precios base: ${variantText}`);
    } else if (p.precioCop !== null) {
      lines.push(`- Precio base: ${formatCop(p.precioCop)}`);
    } else {
      lines.push("- Precio: Por cotizar según diseño y largo");
    }
    lines.push(`- Descripción: ${p.descripcion}`);
    lines.push("");
  }

  lines.push("## Más diseños de Aretes Tejidos por encargo");
  lines.push("");
  for (const col of catalog.colecciones) {
    const items = catalog.disenosPorEncargo.filter(
      (d) => d.coleccion === col.id,
    );
    if (items.length === 0) continue;
    lines.push(`### ${col.nombre}`);
    for (const item of items) {
      lines.push(
        `- Aretes ${item.nombre}: ${formatCop(item.precioCop)} (${item.tecnica})`,
      );
    }
    lines.push("");
  }

  lines.push("## Creaciones Personalizadas");
  lines.push("");
  lines.push(
    "Se cotizan por WhatsApp según idea, colores y tamaño. Requieren un Anticipo del 50 % para iniciar la elaboración.",
  );
  lines.push("");
  for (const item of catalog.creacionesPersonalizadas) {
    lines.push(`- **${item.titulo}** (${item.tecnica}): ${item.descripcion}`);
  }
  lines.push("");

  lines.push("## Cómo pedir");
  lines.push("");
  for (const step of ORDER_STEPS) {
    lines.push(`${step.number}. **${step.title}**: ${step.body}`);
  }
  lines.push("");

  lines.push("## Quiénes somos");
  lines.push("");
  for (const founder of FOUNDERS) {
    const linkedinSuffix = founder.linkedinUrl
      ? ` LinkedIn: ${founder.linkedinUrl}`
      : "";
    lines.push(
      `- **${founder.name}** (${founder.role}): ${founder.description}${linkedinSuffix}`,
    );
  }
  lines.push("");

  lines.push("## Preguntas frecuentes");
  lines.push("");
  for (const faq of FAQS) {
    lines.push(`### ${faq.q}`);
    lines.push(faq.a);
    lines.push("");
  }

  return lines.join("\n");
}
