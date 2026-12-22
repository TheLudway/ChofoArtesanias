import { describe, expect, test } from "bun:test";
import { getRouteTitle, matchRoute, normalizePath, ROUTES } from "./router";

describe("router helpers", () => {
  test("normalizes trailing slashes, queries, and hashes", () => {
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("/catalogo/")).toBe("/catalogo");
    expect(normalizePath("/catalogo?categoria=aretes-tejidos")).toBe("/catalogo");
    expect(normalizePath("nosotras#top")).toBe("/nosotras");
    expect(normalizePath("")).toBe("/");
  });

  test("matches all canonical routes and handles trailing slashes", () => {
    for (const route of ROUTES) {
      expect(matchRoute(route.path)?.path).toBe(route.path);
      if (route.path !== "/") {
        expect(matchRoute(`${route.path}/`)?.path).toBe(route.path);
      }
    }
  });

  test("returns null and 404 title for unknown paths", () => {
    expect(matchRoute("/no-existe")).toBeNull();
    expect(getRouteTitle("/no-existe")).toContain("Página no encontrada");
  });
});
