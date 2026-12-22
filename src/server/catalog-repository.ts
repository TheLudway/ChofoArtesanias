import { CATALOG_DATA } from "../data/catalog";
import type { CatalogData } from "../domain/types";

/**
 * Abstraction boundary between HTTP routes and catalog storage.
 * v1 reads from the typed static catalog in src/data/catalog.ts.
 * A future Python backend helper (see ADR-0002) can replace this
 * implementation behind the same HTTP/JSON contract without changing the UI.
 */
export interface CatalogRepository {
  getCatalog(): Promise<CatalogData>;
}

export class StaticCatalogRepository implements CatalogRepository {
  async getCatalog(): Promise<CatalogData> {
    return CATALOG_DATA;
  }
}

export const defaultCatalogRepository: CatalogRepository =
  new StaticCatalogRepository();
