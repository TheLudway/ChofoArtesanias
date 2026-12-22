import { useMemo } from "react";
import { CatalogSection } from "../components/CatalogSection";
import type {
  CatalogData,
  CategoriaId,
  ColeccionId,
  DisenoPorEncargo,
  Producto,
} from "../domain/types";
import { useRouter } from "../router";

interface CatalogPageProps {
  catalog: CatalogData;
  onSelectProduct: (producto: Producto) => void;
  onQuickAddProduct: (producto: Producto) => void;
  onAddDisenoEncargo: (diseno: DisenoPorEncargo) => void;
}

export function CatalogPage({
  catalog,
  onSelectProduct,
  onQuickAddProduct,
  onAddDisenoEncargo,
}: CatalogPageProps) {
  const { search } = useRouter();

  const { initialCategoria, initialColeccion } = useMemo(() => {
    const params = new URLSearchParams(search);
    const catParam = params.get("categoria");
    const colParam = params.get("coleccion");

    const validCat: "todas" | CategoriaId = catalog.categorias.some(
      (c) => c.id === catParam,
    )
      ? (catParam as CategoriaId)
      : "todas";
    const validCol: "todas" | ColeccionId = catalog.colecciones.some(
      (c) => c.id === colParam,
    )
      ? (colParam as ColeccionId)
      : "todas";

    return { initialCategoria: validCat, initialColeccion: validCol };
  }, [search, catalog.categorias, catalog.colecciones]);

  return (
    <CatalogSection
      catalog={catalog}
      initialCategoria={initialCategoria}
      initialColeccion={initialColeccion}
      onSelectProduct={onSelectProduct}
      onQuickAddProduct={onQuickAddProduct}
      onAddDisenoEncargo={onAddDisenoEncargo}
    />
  );
}
