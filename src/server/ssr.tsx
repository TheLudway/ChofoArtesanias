import { renderToString } from "react-dom/server";
import { App } from "../App";
import { matchRoute } from "../domain/router";
import { buildPageSeo } from "../domain/seo";
import type { AppConfig, CatalogData } from "../domain/types";

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

export interface RenderDocumentParams {
  templateHtml: string;
  pathname: string;
  search: string;
  catalog: CatalogData;
  config: AppConfig;
}

export interface RenderedDocument {
  status: 200 | 404;
  html: string;
}

export function renderDocumentHtml({
  templateHtml,
  pathname,
  search,
  catalog,
  config,
}: RenderDocumentParams): RenderedDocument {
  const match = matchRoute(pathname, catalog.productos);
  const seo = buildPageSeo(match, catalog, config);

  const appMarkup = renderToString(
    <App
      initialPath={pathname}
      initialSearch={search}
      initialCatalog={catalog}
      initialConfig={config}
    />,
  );

  const headLines: string[] = [
    `<title>${escapeHtmlText(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`,
  ];

  if (seo.canonicalUrl) {
    headLines.push(
      `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
    );
  }

  if (config.googleSiteVerification) {
    headLines.push(
      `<meta name="google-site-verification" content="${escapeHtmlAttr(config.googleSiteVerification)}" />`,
    );
  }

  headLines.push(
    `<meta property="og:site_name" content="ChofoArtesanías" />`,
    `<meta property="og:locale" content="es_CO" />`,
    `<meta property="og:type" content="${seo.ogType}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
  );

  if (seo.canonicalUrl) {
    headLines.push(
      `<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
    );
  }

  headLines.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<script type="application/ld+json">${safeJsonForScript(seo.jsonLd)}</script>`,
  );

  // Strip static placeholder <title> and <meta name="description"> from template before injecting route-specific tags
  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, "");

  html = html.replace("</head>", `    ${headLines.join("\n    ")}\n  </head>`);

  const stateScript = `<script id="__CHOFO_STATE__" type="application/json">${safeJsonForScript({ config, catalog })}</script>`;
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${appMarkup}</div>\n    ${stateScript}`,
  );

  return { status: seo.status, html };
}
