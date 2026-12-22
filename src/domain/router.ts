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

export const ROUTES: RouteMeta[] = [
  {
    path: "/",
    label: "Inicio",
    title: "ChofoArtesanías — Detalles que nacen del corazón",
  },
  {
    path: "/catalogo",
    label: "Catálogo",
    title: "Catálogo — ChofoArtesanías",
  },
  {
    path: "/personalizadas",
    label: "Personalizadas",
    title: "Creaciones Personalizadas — ChofoArtesanías",
  },
  {
    path: "/como-pedir",
    label: "Cómo pedir",
    title: "Cómo pedir — ChofoArtesanías",
  },
  {
    path: "/nosotras",
    label: "Nosotras",
    title: "Quiénes somos — ChofoArtesanías",
  },
  {
    path: "/preguntas",
    label: "Preguntas",
    title: "Preguntas frecuentes — ChofoArtesanías",
  },
];

const ROUTE_MAP = new Map<string, RouteMeta>(ROUTES.map((r) => [r.path, r]));

export function normalizePath(rawPath: string): string {
  const withoutQuery = rawPath.split("?")[0]?.split("#")[0] ?? "/";
  const trimmed = withoutQuery.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const withoutTrailing = withLeadingSlash.replace(/\/+$/, "");
  return withoutTrailing || "/";
}

export function matchRoute(rawPath: string): RouteMeta | null {
  const normalized = normalizePath(rawPath);
  return ROUTE_MAP.get(normalized) ?? null;
}

export function getRouteTitle(rawPath: string): string {
  return (
    matchRoute(rawPath)?.title ?? "Página no encontrada — ChofoArtesanías"
  );
}
