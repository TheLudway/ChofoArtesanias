import { useEffect, useState } from "react";
import type { Producto, Variante } from "../domain/types";
import {
  buildSingleProductMessage,
  buildWhatsappUrl,
  formatCop,
} from "../domain/whatsapp";
import { CloseIcon, MinusIcon, PlusIcon, WhatsAppIcon } from "./Icons";

interface ProductModalProps {
  producto: Producto | null;
  whatsappNumber: string;
  onClose: () => void;
  onAddToBolsa: (params: {
    producto: Producto;
    variante?: Variante;
    cantidad: number;
    nota?: string;
  }) => void;
}

export function ProductModal({
  producto,
  whatsappNumber,
  onClose,
  onAddToBolsa,
}: ProductModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVarianteId, setSelectedVarianteId] = useState<string>("");
  const [cantidad, setCantidad] = useState(1);
  const [nota, setNota] = useState("");

  useEffect(() => {
    if (!producto) return;
    setActiveImageIdx(0);
    setSelectedVarianteId(producto.variantes?.[0]?.id ?? "");
    setCantidad(1);
    setNota("");
  }, [producto]);

  useEffect(() => {
    if (!producto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [producto, onClose]);

  if (!producto) return null;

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/55 animate-scrim-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-paper border border-hairline-strong w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-modal-in">
        <div className="sticky top-0 z-10 bg-paper border-b border-hairline px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <span className="text-xs uppercase tracking-[0.16em] text-olive">
            {producto.tecnica}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
            aria-label="Cerrar detalle del producto"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Gallery */}
          <div className="flex flex-col gap-3">
            <div className="aspect-[4/4.5] overflow-hidden bg-linen border border-hairline">
              {activeImage && (
                <img
                  key={activeImage}
                  src={activeImage}
                  alt={producto.nombre}
                  className="w-full h-full object-cover animate-scrim-in"
                />
              )}
            </div>

            {producto.imagenes.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {producto.imagenes.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-square overflow-hidden border transition-colors cursor-pointer ${
                      idx === activeImageIdx
                        ? "border-olive"
                        : "border-hairline hover:border-hairline-strong"
                    }`}
                    aria-label={`Ver imagen ${idx + 1} de ${producto.nombre}`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & actions */}
          <div className="flex flex-col">
            <h2
              id="product-modal-title"
              className="text-3xl leading-tight text-ink"
            >
              {producto.nombre}
            </h2>

            <p className="mt-2 text-lg font-medium text-chestnut tabular-nums">
              {effectivePrice !== null
                ? `${formatCop(effectivePrice)} · valor base`
                : "Por cotizar según diseño y largo"}
            </p>

            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-ink-muted">
              {producto.descripcion}
            </p>

            {producto.materiales && (
              <p className="mt-3 text-xs text-ink-muted border-l-2 border-hairline-strong pl-3">
                <strong className="text-ink font-medium">Materiales:</strong>{" "}
                {producto.materiales}
              </p>
            )}

            {/* Variant selector */}
            {producto.variantes && producto.variantes.length > 0 && (
              <div className="mt-5">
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

            {/* Quantity */}
            <div className="mt-5 flex items-center justify-between gap-4">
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

            {/* Optional customization note */}
            {producto.personalizable && (
              <div className="mt-5">
                <label
                  htmlFor="product-note"
                  className="block text-xs uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  Nota de personalización (opcional)
                </label>
                <input
                  id="product-note"
                  type="text"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  maxLength={140}
                  placeholder="Ej.: color favorito, tamaño especial o detalle..."
                  className="w-full px-3 py-2.5 text-sm bg-canvas border border-hairline-strong text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-olive"
                />
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 pt-5 border-t border-hairline flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onAddToBolsa({
                    producto,
                    variante: selectedVariante,
                    cantidad,
                    nota,
                  });
                  onClose();
                }}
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
          </div>
        </div>
      </div>
    </div>
  );
}
