import { useEffect } from "react";
import type { BolsaItem } from "../domain/types";
import {
  buildBolsaMessage,
  buildWhatsappUrl,
  calculateBolsaSummary,
  formatCop,
} from "../domain/whatsapp";
import {
  CloseIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
  WhatsAppIcon,
} from "./Icons";

interface BolsaDrawerProps {
  open: boolean;
  items: BolsaItem[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClear: () => void;
}

export function BolsaDrawer({
  open,
  items,
  whatsappNumber,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClear,
}: BolsaDrawerProps) {
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const summary = calculateBolsaSummary(items);
  const waUrl = buildWhatsappUrl(whatsappNumber, buildBolsaMessage(items));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/50 animate-scrim-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bolsa-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="bg-paper border-l border-hairline-strong w-full max-w-md h-full flex flex-col animate-drawer-in">
        <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-4">
          <div>
            <h2 id="bolsa-drawer-title" className="text-2xl text-ink">
              Bolsa de Pedido
            </h2>
            <p className="text-xs text-ink-muted tabular-nums">
              {summary.totalUnits}{" "}
              {summary.totalUnits === 1 ? "producto" : "productos"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
            aria-label="Cerrar Bolsa de Pedido"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-2xl text-ink mb-2">
                Tu bolsa está vacía
              </p>
              <p className="text-sm text-ink-muted leading-relaxed">
                Agrega aretes, gorros, bufandas o diseños por encargo y te
                preparamos el mensaje listo para enviar por WhatsApp.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {items.map((item) => (
                <li key={item.key} className="py-4 flex gap-3.5">
                  {item.imagen ? (
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      className="w-16 h-20 object-cover bg-linen border border-hairline shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-20 bg-linen border border-hairline flex items-center justify-center shrink-0 text-[10px] uppercase tracking-wider text-ink-muted text-center px-1">
                      Por encargo
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-ink leading-snug">
                          {item.nombre}
                        </p>
                        {item.varianteNombre && (
                          <p className="text-xs text-ink-muted">
                            Variante: {item.varianteNombre}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        className="p-1 text-ink-muted hover:text-chestnut transition-colors cursor-pointer"
                        aria-label={`Quitar ${item.nombre}`}
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {item.nota && (
                      <p className="mt-1 text-xs text-ink-muted italic break-words">
                        Nota: {item.nota}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-hairline-strong bg-canvas">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          className="p-1.5 text-ink hover:bg-linen transition-colors cursor-pointer"
                          aria-label={`Disminuir cantidad de ${item.nombre}`}
                        >
                          <MinusIcon className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs tabular-nums">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          className="p-1.5 text-ink hover:bg-linen transition-colors cursor-pointer"
                          aria-label={`Aumentar cantidad de ${item.nombre}`}
                        >
                          <PlusIcon className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-medium text-ink tabular-nums">
                        {item.precioCop !== null
                          ? formatCop(item.precioCop * item.cantidad, false)
                          : "Por cotizar"}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-hairline-strong bg-canvas space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-ink-muted">Subtotal estimado</span>
              <span className="text-lg font-medium text-ink tabular-nums text-right">
                {summary.fixedSubtotalCop > 0
                  ? formatCop(summary.fixedSubtotalCop)
                  : "Por cotizar"}
              </span>
            </div>

            {summary.fixedSubtotalCop > 0 && summary.quoteOnlyCount > 0 && (
              <p className="text-xs text-chestnut">
                + {summary.quoteOnlyCount}{" "}
                {summary.quoteOnlyCount === 1 ? "producto" : "productos"} por
                cotizar
              </p>
            )}

            <p className="text-xs text-ink-muted leading-relaxed">
              El envío y los ajustes personalizados se confirman por WhatsApp.
              Pagos por <strong className="text-ink font-medium">Nequi</strong>{" "}
              y <strong className="text-ink font-medium">Bre-B</strong>.
            </p>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-whatsapp hover:bg-whatsapp-dark text-paper text-sm font-medium transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Enviar pedido por WhatsApp
            </a>

            <button
              type="button"
              onClick={onClear}
              className="w-full py-2 text-xs text-ink-muted hover:text-chestnut transition-colors cursor-pointer"
            >
              Vaciar bolsa
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
