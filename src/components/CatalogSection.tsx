import { useMemo, useState } from "react";
import type {
  CatalogData,
  CategoriaId,
  ColeccionId,
  DisenoPorEncargo,
  Producto,
} from "../domain/types";
import { formatCop } from "../domain/whatsapp";
import { PlusIcon } from "./Icons";

interface CatalogSectionProps {
  catalog: CatalogData;
  initialCategoria?: CategoriaFilter;
  initialColeccion?: ColeccionFilter;
  onSelectProduct: (producto: Producto) => void;
  onQuickAddProduct: (producto: Producto) => void;
  onAddDisenoEncargo: (diseno: DisenoPorEncargo) => void;
}

type CategoriaFilter = "todas" | CategoriaId;
type ColeccionFilter = "todas" | ColeccionId;

export function CatalogSection({
  catalog,
  initialCategoria = "todas",
  initialColeccion = "todas",
  onSelectProduct,
  onQuickAddProduct,
  onAddDisenoEncargo,
}: CatalogSectionProps) {
  const [categoria, setCategoria] = useState<CategoriaFilter>(initialCategoria);
  const [coleccion, setColeccion] = useState<ColeccionFilter>(initialColeccion);

  const availableColecciones = useMemo(() => {
    const ids = new Set<ColeccionId>();
    for (const p of catalog.productos) {
      if ((categoria === "todas" || p.categoria === categoria) && p.coleccion) {
        ids.add(p.coleccion);
      }
    }
    for (const d of catalog.disenosPorEncargo) {
      if (categoria === "todas" || d.categoria === categoria) {
        ids.add(d.coleccion);
      }
    }
    return catalog.colecciones.filter((c) => ids.has(c.id));
  }, [catalog, categoria]);

  const effectiveColeccion: ColeccionFilter =
    coleccion === "todas" ||
    availableColecciones.some((c) => c.id === coleccion)
      ? coleccion
      : "todas";

  const filteredProductos = useMemo(() => {
    return catalog.productos.filter((p) => {
      if (categoria !== "todas" && p.categoria !== categoria) return false;
      if (effectiveColeccion !== "todas" && p.coleccion !== effectiveColeccion) {
        return false;
      }
      return true;
    });
  }, [catalog.productos, categoria, effectiveColeccion]);

  const groupedDisenos = useMemo(() => {
    const filtered = catalog.disenosPorEncargo.filter((d) => {
      if (categoria !== "todas" && d.categoria !== categoria) return false;
      if (effectiveColeccion !== "todas" && d.coleccion !== effectiveColeccion) {
        return false;
      }
      return true;
    });

    return catalog.colecciones
      .map((col) => ({
        coleccion: col,
        items: filtered.filter((item) => item.coleccion === col.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [catalog.colecciones, catalog.disenosPorEncargo, categoria, effectiveColeccion]);

  const categoriaNombre = (id: CategoriaId) =>
    catalog.categorias.find((c) => c.id === id)?.nombre ?? id;

  const coleccionNombre = (id?: ColeccionId) =>
    id ? (catalog.colecciones.find((c) => c.id === id)?.nombre ?? id) : null;

  function renderPrecio(producto: Producto): string {
    if (producto.variantes && producto.variantes.length > 0) {
      const minPrice = Math.min(...producto.variantes.map((v) => v.precioCop));
      return `Desde ${formatCop(minPrice, false)}`;
    }
    if (producto.precioCop !== null) {
      return formatCop(producto.precioCop, false);
    }
    return "Por cotizar";
  }

  return (
    <section id="catalogo" className="border-b border-hairline bg-canvas">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
              Nuestros Productos · Croché
            </p>
            <h2 className="text-3xl sm:text-4xl text-ink">Catálogo</h2>
          </div>
          <p className="text-sm sm:text-[15px] text-ink-muted max-w-md leading-relaxed">
            Los precios publicados corresponden al diseño base. Todos los
            productos se pueden personalizar en color y tamaño según
            disponibilidad.
          </p>
        </div>

        {/* Category tabs */}
        <div
          className="flex flex-wrap items-center gap-2 pt-6"
          role="tablist"
          aria-label="Filtrar por categoría"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoria === "todas"}
            onClick={() => {
              setCategoria("todas");
              setColeccion("todas");
            }}
            className={`px-4 py-2 text-sm border transition-colors cursor-pointer ${
              categoria === "todas"
                ? "bg-olive text-paper border-olive"
                : "bg-paper text-ink border-hairline hover:border-hairline-strong"
            }`}
          >
            Todas las categorías
          </button>
          {catalog.categorias.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={categoria === cat.id}
              onClick={() => {
                setCategoria(cat.id);
                setColeccion("todas");
              }}
              className={`px-4 py-2 text-sm border transition-colors cursor-pointer ${
                categoria === cat.id
                  ? "bg-olive text-paper border-olive"
                  : "bg-paper text-ink border-hairline hover:border-hairline-strong"
              }`}
            >
              {cat.nombre}
            </button>
          ))}
        </div>

        {/* Collection filter chips */}
        {availableColecciones.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 pb-2"
            aria-label="Filtrar por colección"
          >
            <span className="text-xs uppercase tracking-[0.14em] text-ink-muted">
              Colección:
            </span>
            <button
              type="button"
              onClick={() => setColeccion("todas")}
              className={`text-sm pb-0.5 border-b transition-colors cursor-pointer ${
                effectiveColeccion === "todas"
                  ? "text-chestnut border-chestnut font-medium"
                  : "text-ink-muted border-transparent hover:text-ink"
              }`}
            >
              Todas
            </button>
            {availableColecciones.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setColeccion(col.id)}
                className={`text-sm pb-0.5 border-b transition-colors cursor-pointer ${
                  effectiveColeccion === col.id
                    ? "text-chestnut border-chestnut font-medium"
                    : "text-ink-muted border-transparent hover:text-ink"
                }`}
              >
                {col.nombre}
              </button>
            ))}
          </div>
        )}

        {/* Photographed Products Grid */}
        {filteredProductos.length > 0 && (
          <div
            key={`${categoria}-${effectiveColeccion}`}
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-page-enter"
          >
            {filteredProductos.map((producto) => {
              const colLabel = coleccionNombre(producto.coleccion);
              const hasVariants =
                producto.variantes && producto.variantes.length > 0;
              return (
                <article
                  key={producto.id}
                  className="bg-paper border border-hairline hover:-translate-y-0.5 hover:border-hairline-strong transition-all duration-300 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(producto)}
                    className="block text-left w-full group cursor-pointer"
                    aria-label={`Ver detalles de ${producto.nombre}`}
                  >
                    <div className="aspect-[4/4.3] overflow-hidden bg-linen border-b border-hairline">
                      <img
                        src={producto.imagenes[0]}
                        alt={producto.nombre}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </button>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-1.5">
                      <span>{categoriaNombre(producto.categoria)}</span>
                      {colLabel && <span>{colLabel}</span>}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(producto)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="text-[23px] leading-snug text-ink hover:text-chestnut transition-colors">
                        {producto.nombre}
                      </h3>
                    </button>

                    <p className="mt-2 text-sm text-ink-muted leading-relaxed line-clamp-2 flex-1">
                      {producto.descripcion}
                    </p>

                    <div className="mt-5 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[15px] font-medium text-ink tabular-nums">
                          {renderPrecio(producto)}
                        </p>
                        {hasVariants && (
                          <p className="text-[11px] text-ink-muted">
                            Adulto · Niño · Bebé
                          </p>
                        )}
                      </div>

                      {hasVariants ? (
                        <button
                          type="button"
                          onClick={() => onSelectProduct(producto)}
                          className="px-3.5 py-2 border border-hairline-strong text-xs font-medium text-ink hover:bg-linen transition-colors cursor-pointer"
                        >
                          Elegir talla
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onQuickAddProduct(producto)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-olive text-olive hover:bg-olive hover:text-paper text-xs font-medium transition-colors cursor-pointer"
                        >
                          <PlusIcon className="w-3.5 h-3.5" />
                          Agregar
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Unphotographed catalog designs presented cleanly as an editorial price list */}
        {groupedDisenos.length > 0 && (
          <div className="mt-14 pt-10 border-t border-hairline">
            <div className="mb-8">
              <p className="text-xs uppercase tracking-[0.18em] text-olive mb-1.5">
                Aretes tejidos adicionales
              </p>
              <h3 className="text-2xl sm:text-3xl text-ink">
                Más diseños por encargo
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted max-w-xl">
                Estos diseños también hacen parte de nuestro catálogo. Agrégalos
                a tu Bolsa de Pedido y te compartimos fotos de referencia y
                colores disponibles por WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              {groupedDisenos.map(({ coleccion: col, items }) => (
                <div key={col.id}>
                  <div className="pb-2 border-b border-hairline-strong flex items-baseline justify-between gap-2">
                    <h4 className="text-xl text-chestnut">{col.nombre}</h4>
                    <span className="text-xs text-ink-muted italic">
                      {col.lema}
                    </span>
                  </div>
                  <ul className="divide-y divide-hairline">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] text-ink truncate">
                            {item.nombre}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {item.tecnica} · Aretes Tejidos
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm font-medium text-ink tabular-nums">
                            {formatCop(item.precioCop, false)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddDisenoEncargo(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-hairline-strong bg-paper hover:bg-linen text-ink text-xs transition-colors cursor-pointer"
                            aria-label={`Agregar ${item.nombre} a la Bolsa de Pedido`}
                          >
                            <PlusIcon className="w-3.5 h-3.5 text-olive" />
                            Agregar
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
