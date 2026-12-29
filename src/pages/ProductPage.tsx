import { useEffect, useMemo, useState } from "react";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "../components/Icons";
import { buildProductPath } from "../domain/router";
import type { CatalogData, Producto, Variante } from "../domain/types";
import {
  buildSingleProductMessage,
  buildWhatsappUrl,
  formatCop,
  formatProductoBasePrice,
} from "../domain/whatsapp";
import { Link } from "../router";

interface ProductPageProps {
  producto: Producto;
  catalog: CatalogData;
  whatsappNumber: string;
  onAddToBolsa: (params: {
    producto: Producto;
    variante?: Variante;
    cantidad: number;
    nota?: string;
  }) => void;
}

export function ProductPage({
  producto,
  catalog,
  whatsappNumber,
  onAddToBolsa,
}: ProductPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [hasSwitchedImage, setHasSwitchedImage] = useState(false);
  const [selectedVarianteId, setSelectedVarianteId] = useState<string>(
    producto.variantes?.[0]?.id ?? "",
  );
  const [cantidad, setCantidad] = useState(1);
  const [nota, setNota] = useState("");

  useEffect(() => {
    setActiveImageIdx(0);
    setHasSwitchedImage(false);
    setSelectedVarianteId(producto.variantes?.[0]?.id ?? "");
    setCantidad(1);
    setNota("");
  }, [producto.id]);

  const categoriaMeta = catalog.categorias.find(
    (c) => c.id === producto.categoria,
  );
  const coleccionMeta = producto.coleccion
    ? catalog.colecciones.find((c) => c.id === producto.coleccion)
    : undefined;

  const selectedVariante = producto.variantes?.find(
    (v) => v.id === selectedVarianteId,
  );
  const effectivePrice = selectedVariante
    ? selectedVariante.precioCop
    : producto.precioCop;
  const activeImage =
    producto.imagenes[activeImageIdx] ?? producto.imagenes[0] ?? "";

  const directWaUrl = buildWhatsappUrl(
    whatsappNumber,
    buildSingleProductMessage({
      nombre: producto.nombre,
      varianteNombre: selectedVariante?.nombre,
      precioCop: effectivePrice,
      cantidad,
      nota,
    }),
  );

  const relacionados = useMemo(() => {
    const sameCategory = catalog.productos.filter(
      (p) => p.id !== producto.id && p.categoria === producto.categoria,
    );
    const others = catalog.productos.filter(
      (p) => p.id !== producto.id && p.categoria !== producto.categoria,
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [catalog.productos, producto.id, producto.categoria]);

  return (
    <>
      <section className="border-b border-hairline bg-canvas">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
          <nav
            aria-label="Ruta de navegación"
            className="text-xs text-ink-muted mb-8 flex flex-wrap items-center gap-2"
          >
            <Link to="/" className="hover:text-ink transition-colors">
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/catalogo" className="hover:text-ink transition-colors">
              Catálogo
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink" aria-current="page">
              {producto.nombre}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Gallery */}
            <div className="lg:col-span-6 flex flex-col gap-3">
              <div className="aspect-[4/4.5] overflow-hidden bg-linen border border-hairline">
                {activeImage && (
                  <img
                    key={activeImage}
                    src={activeImage}
                    alt={`${producto.nombre} — hecho a mano en ${producto.tecnica} por ChofoArtesanías`}
                    fetchPriority="high"
                    className={`w-full h-full object-cover ${hasSwitchedImage ? "animate-scrim-in" : ""}`}
                  />
                )}
              </div>

              {producto.imagenes.length > 1 && (
                <div className="grid grid-cols-4 gap-2.5">
                  {producto.imagenes.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => {
                        setHasSwitchedImage(true);
                        setActiveImageIdx(idx);
                      }}
                      className={`aspect-square overflow-hidden border transition-colors cursor-pointer ${
                        idx === activeImageIdx
                          ? "border-olive"
                          : "border-hairline hover:border-hairline-strong"
                      }`}
                      aria-label={`Ver foto ${idx + 1} de ${producto.nombre}`}
                    >
                      <img
                        src={img}
                        alt=""
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="lg:col-span-6 bg-paper border border-hairline p-6 sm:p-8 flex flex-col">
              <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-olive mb-2">
                <span>{categoriaMeta?.nombre ?? producto.categoria}</span>
                {coleccionMeta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{coleccionMeta.nombre}</span>
                  </>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl leading-tight text-ink">
                {producto.nombre}
              </h1>

              <p className="mt-3 text-xl font-medium text-chestnut tabular-nums">
                {effectivePrice !== null
                  ? `${formatCop(effectivePrice)} · valor base`
                  : "Por cotizar según diseño y largo"}
              </p>

              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-ink-muted">
                {producto.descripcion}
              </p>

              <dl className="mt-5 pt-4 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="uppercase tracking-[0.12em] text-ink-muted">
                    Técnica
                  </dt>
                  <dd className="text-ink mt-0.5">{producto.tecnica}</dd>
                </div>
                {producto.materiales && (
                  <div>
                    <dt className="uppercase tracking-[0.12em] text-ink-muted">
                      Materiales
                    </dt>
                    <dd className="text-ink mt-0.5">{producto.materiales}</dd>
                  </div>
                )}
              </dl>

              {producto.variantes && producto.variantes.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs uppercase tracking-[0.14em] text-ink-muted mb-2">
                    Variante
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {producto.variantes.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVarianteId(v.id)}
                        className={`px-2 py-2.5 border text-center transition-colors cursor-pointer ${
                          v.id === selectedVarianteId
                            ? "bg-olive text-paper border-olive"
                            : "bg-canvas text-ink border-hairline hover:border-hairline-strong"
                        }`}
                      >
                        <span className="block text-sm font-medium">
                          {v.nombre}
                        </span>
                        <span
                          className={`block text-[11px] tabular-nums ${
                            v.id === selectedVarianteId
                              ? "text-paper/90"
                              : "text-ink-muted"
                          }`}
                        >
                          {formatCop(v.precioCop, false)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.14em] text-ink-muted">
                  Cantidad
                </span>
                <div className="inline-flex items-center border border-hairline-strong bg-canvas">
                  <button
                    type="button"
                    onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                    className="p-2 text-ink hover:bg-linen transition-colors cursor-pointer"
                    aria-label="Disminuir cantidad"
                  >
                    <MinusIcon className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm tabular-nums">{cantidad}</span>
                  <button
                    type="button"
                    onClick={() => setCantidad((c) => c + 1)}
                    className="p-2 text-ink hover:bg-linen transition-colors cursor-pointer"
                    aria-label="Aumentar cantidad"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {producto.personalizable && (
                <div className="mt-5">
                  <label
                    htmlFor="product-page-note"
                    className="block text-xs uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                  >
                    Nota de personalización (opcional)
                  </label>
                  <input
                    id="product-page-note"
                    type="text"
                    value={nota}
                    onChange={(e) => setNota(e.target.value)}
                    maxLength={140}
                    placeholder="Ej.: color favorito, tamaño especial o detalle..."
                    className="w-full px-3 py-2.5 text-sm bg-canvas border border-hairline-strong text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-olive"
                  />
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-hairline flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onAddToBolsa({
                      producto,
                      variante: selectedVariante,
                      cantidad,
                      nota,
                    })
                  }
                  className="w-full py-3 px-4 bg-olive hover:bg-olive-dark text-paper text-sm font-medium transition-colors cursor-pointer"
                >
                  Agregar a la Bolsa de Pedido
                </button>
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 border border-hairline-strong bg-canvas hover:bg-linen text-ink text-sm font-medium transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-whatsapp" />
                  Pedir solo este por WhatsApp
                </a>
              </div>

              <p className="mt-4 text-xs text-ink-muted leading-relaxed">
                Pagos por <strong className="text-ink font-medium">Nequi</strong>{" "}
                y <strong className="text-ink font-medium">Bre-B</strong>.
                Entregas locales por domicilio y envíos nacionales en Colombia.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related products */}
      {relacionados.length > 0 && (
        <section className="border-b border-hairline bg-paper">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-hairline">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-olive mb-1">
                  Más del taller
                </p>
                <h2 className="text-2xl sm:text-3xl text-ink">
                  También te puede gustar
                </h2>
              </div>
              <Link
                to="/catalogo"
                className="text-sm text-chestnut hover:text-chestnut-dark border-b border-chestnut pb-0.5 transition-colors"
              >
                Ver catálogo →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relacionados.map((item) => {
                const path = buildProductPath(item);
                return (
                  <article
                    key={item.id}
                    className="bg-canvas border border-hairline hover:-translate-y-0.5 hover:border-hairline-strong transition-all duration-300 flex flex-col"
                  >
                    <Link
                      to={path}
                      className="block group"
                      aria-label={`Ver ${item.nombre}`}
                    >
                      <div className="aspect-[4/4.2] overflow-hidden bg-linen border-b border-hairline">
                        <img
                          src={item.imagenes[0]}
                          alt={`${item.nombre} — ChofoArtesanías`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </Link>
                    <div className="p-4 flex flex-col flex-1">
                      <Link to={path}>
                        <h3 className="text-xl text-ink hover:text-chestnut transition-colors">
                          {item.nombre}
                        </h3>
                      </Link>
                      <p className="mt-auto pt-3 text-sm font-medium text-ink tabular-nums">
                        {formatProductoBasePrice(item)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
