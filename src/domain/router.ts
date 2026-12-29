import type { Producto } from "./types";

export type RoutePath =
  | "/"
  | "/catalogo"
  | "/personalizadas"
  | "/como-pedir"
  | "/nosotras"
  | "/preguntas";

export interface RouteMeta {
  path: RoutePath;
  label: string;
  title: string;
}

export type RouteMatch =
  | { type: "static"; route: RouteMeta }
  | { type: "product"; producto: Producto }
  | { type: "not-found" };

export const ROUTES: RouteMeta[] = [
  {
    path: "/",
    label: "Inicio",
    title: "ChofoArtesanías — Aretes, gorros y artesanías hechas a mano",
  },
  {
    path: "/catalogo",
    label: "Catálogo",
    title: "Catálogo de aretes, gorros y bufandas tejidas — ChofoArtesanías",
  },
  {
    path: "/personalizadas",
    label: "Personalizadas",
    title: "Creaciones Personalizadas hechas a mano — ChofoArtesanías",
  },
  {
    path: "/como-pedir",
    label: "Cómo pedir",
    title: "Cómo pedir por WhatsApp, Nequi y Bre-B — ChofoArtesanías",
  },
  {
    path: "/nosotras",
    label: "Nosotras",
    title: "Quiénes somos: Elsa y Sofía — ChofoArtesanías",
  },
  {
    path: "/preguntas",
    label: "Preguntas",
    title: "Preguntas frecuentes sobre envíos y pagos — ChofoArtesanías",
  },
];

const ROUTE_MAP = new Map<string, RouteMeta>(ROUTES.map((r) => [r.path, r]));

const PRODUCT_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*-[0-9a-f]{8}$/;
const PRODUCT_PREFIX = "/catalogo/";

export function isValidProductSlug(slug: string): boolean {
  return PRODUCT_SLUG_RE.test(slug);
}

export function buildProductPath(producto: Pick<Producto, "slug">): string {
  return `${PRODUCT_PREFIX}${producto.slug}`;
}

export function normalizePath(rawPath: string): string {
  const withoutQuery = rawPath.split("?")[0]?.split("#")[0] ?? "/";
  const trimmed = withoutQuery.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const withoutTrailing = withLeadingSlash.replace(/\/+$/, "");
  return withoutTrailing || "/";
}

export function matchRoute(
  rawPath: string,
  productos: readonly Producto[] = [],
): RouteMatch {
  const normalized = normalizePath(rawPath);
  const staticRoute = ROUTE_MAP.get(normalized);
  if (staticRoute) {
    return { type: "static", route: staticRoute };
  }

  if (normalized.startsWith(PRODUCT_PREFIX)) {
    const slug = normalized.slice(PRODUCT_PREFIX.length);
    if (!slug.includes("/") && isValidProductSlug(slug)) {
      const producto = productos.find((p) => p.slug === slug);
      if (producto) {
        return { type: "product", producto };
      }
    }
  }

  return { type: "not-found" };
}
