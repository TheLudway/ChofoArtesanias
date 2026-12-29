import { describe, expect, test } from "bun:test";
import { CATALOG_DATA } from "../data/catalog";
import {
  buildProductPath,
  isValidProductSlug,
  matchRoute,
  normalizePath,
  ROUTES,
} from "./router";

describe("router seam", () => {
  test("normalizes trailing slashes, queries, and hashes", () => {
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("/catalogo/")).toBe("/catalogo");
    expect(normalizePath("/catalogo?categoria=aretes-tejidos")).toBe("/catalogo");
    expect(normalizePath("nosotras#top")).toBe("/nosotras");
    expect(normalizePath("")).toBe("/");
  });

  test("matches all 6 canonical static routes including trailing slashes", () => {
    for (const route of ROUTES) {
      const matched = matchRoute(route.path, CATALOG_DATA.productos);
      expect(matched.type).toBe("static");
      if (matched.type === "static") {
        expect(matched.route.path).toBe(route.path);
      }
      if (route.path !== "/") {
        const withSlash = matchRoute(`${route.path}/`, CATALOG_DATA.productos);
        expect(withSlash.type).toBe("static");
      }
    }
  });

  test("validates non-sequential slug-hash format and rejects sequential numeric IDs", () => {
    for (const producto of CATALOG_DATA.productos) {
      expect(isValidProductSlug(producto.slug)).toBe(true);
      expect(buildProductPath(producto)).toBe(`/catalogo/${producto.slug}`);
    }
    expect(isValidProductSlug("1")).toBe(false);
    expect(isValidProductSlug("2")).toBe(false);
    expect(isValidProductSlug("aretes-monstera")).toBe(false);
    expect(isValidProductSlug("aretes-monstera-123")).toBe(false);
    expect(isValidProductSlug("aretes-monstera-GGGGGGGG")).toBe(false);
  });

  test("resolves /catalogo/<slug>-<8-char-hash> to the matching Producto", () => {
    const matched = matchRoute(
      "/catalogo/aretes-monstera-f7aaba36",
      CATALOG_DATA.productos,
    );
    expect(matched.type).toBe("product");
    if (matched.type === "product") {
      expect(matched.producto.id).toBe("aretes-monstera");
      expect(matched.producto.nombre).toBe("Aretes Monstera");
    }

    const withSlash = matchRoute(
      "/catalogo/aretes-monstera-f7aaba36/",
      CATALOG_DATA.productos,
    );
    expect(withSlash.type).toBe("product");
  });

  test("returns not-found for unknown paths, sequential product IDs, and unknown slugs", () => {
    expect(matchRoute("/no-existe", CATALOG_DATA.productos).type).toBe("not-found");
    expect(matchRoute("/catalogo/1", CATALOG_DATA.productos).type).toBe("not-found");
    expect(
      matchRoute("/catalogo/aretes-monstera", CATALOG_DATA.productos).type,
    ).toBe("not-found");
    expect(
      matchRoute("/catalogo/producto-falso-deadbeef", CATALOG_DATA.productos).type,
    ).toBe("not-found");
  });
});
