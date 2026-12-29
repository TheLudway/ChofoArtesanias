import type { BolsaItem, Producto } from "./types";

export function formatCop(amount: number, includeCurrency = true): string {
  const formatted = new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return includeCurrency ? `$${formatted} COP` : `$${formatted}`;
}

export function formatProductoBasePrice(
  producto: Pick<Producto, "precioCop" | "variantes">,
  includeCurrency = false,
): string {
  if (producto.variantes && producto.variantes.length > 0) {
    const minPrice = Math.min(...producto.variantes.map((v) => v.precioCop));
    return `Desde ${formatCop(minPrice, includeCurrency)}`;
  }
  if (producto.precioCop !== null) {
    return formatCop(producto.precioCop, includeCurrency);
  }
  return "Por cotizar";
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function formatColombianPhoneDisplay(raw: string): string {
  const digits = sanitizeWhatsappNumber(raw);
  const local = digits.startsWith("57") && digits.length === 12 ? digits.slice(2) : digits;
  if (local.length === 10) {
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return raw;
}

export function buildWhatsappUrl(phoneNumber: string, message: string): string {
  const digits = sanitizeWhatsappNumber(phoneNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface SingleProductMessageParams {
  nombre: string;
  varianteNombre?: string;
  precioCop: number | null;
  cantidad?: number;
  nota?: string;
}

export function buildSingleProductMessage({
  nombre,
  varianteNombre,
  precioCop,
  cantidad = 1,
  nota,
}: SingleProductMessageParams): string {
  const lines: string[] = [
    "Hola ChofoArtesanías, me interesa hacer un pedido:",
    "",
  ];

  const variantSuffix = varianteNombre ? ` (${varianteNombre})` : "";
  const qtyPrefix = cantidad > 1 ? `${cantidad} x ` : "";
  const priceText =
    precioCop !== null ? formatCop(precioCop * cantidad) : "Por cotizar";

  lines.push(`- ${qtyPrefix}${nombre}${variantSuffix} — ${priceText}`);

  const trimmedNote = nota?.trim();
  if (trimmedNote) {
    lines.push(`  Personalización: ${trimmedNote}`);
  }

  lines.push("");
  lines.push(
    "¿Me confirman disponibilidad, costo de envío y datos para pago por Nequi o Bre-B? Gracias.",
  );

  return lines.join("\n");
}

export interface BolsaSummary {
  totalUnits: number;
  fixedSubtotalCop: number;
  quoteOnlyCount: number;
}

export function calculateBolsaSummary(items: BolsaItem[]): BolsaSummary {
  let totalUnits = 0;
  let fixedSubtotalCop = 0;
  let quoteOnlyCount = 0;

  for (const item of items) {
    totalUnits += item.cantidad;
    if (item.precioCop === null) {
      quoteOnlyCount += item.cantidad;
    } else {
      fixedSubtotalCop += item.precioCop * item.cantidad;
    }
  }

  return { totalUnits, fixedSubtotalCop, quoteOnlyCount };
}

export function buildBolsaMessage(items: BolsaItem[]): string {
  if (items.length === 0) {
    return "Hola ChofoArtesanías, quisiera consultar sobre sus productos hechos a mano.";
  }

  const summary = calculateBolsaSummary(items);
  const lines: string[] = [
    "Hola ChofoArtesanías, me gustaría confirmar este pedido:",
    "",
  ];

  for (const item of items) {
    const variantSuffix = item.varianteNombre ? ` (${item.varianteNombre})` : "";
    const priceText =
      item.precioCop !== null
        ? formatCop(item.precioCop * item.cantidad)
        : "Por cotizar";
    lines.push(`- ${item.cantidad} x ${item.nombre}${variantSuffix} — ${priceText}`);
    const trimmedNote = item.nota?.trim();
    if (trimmedNote) {
      lines.push(`  Nota: ${trimmedNote}`);
    }
  }

  lines.push("");

  if (summary.fixedSubtotalCop > 0 && summary.quoteOnlyCount > 0) {
    lines.push(
      `Subtotal estimado: ${formatCop(summary.fixedSubtotalCop)} + ${summary.quoteOnlyCount} ${summary.quoteOnlyCount === 1 ? "producto" : "productos"} por cotizar`,
    );
  } else if (summary.fixedSubtotalCop > 0) {
    lines.push(`Subtotal estimado: ${formatCop(summary.fixedSubtotalCop)}`);
  } else {
    lines.push("Subtotal estimado: Por cotizar");
  }

  lines.push(
    "Entiendo que el envío se confirma según destino y el pago se realiza por Nequi o Bre-B. ¿Me ayudan a finalizarlo?",
  );

  return lines.join("\n");
}

export function buildCustomQuoteMessage(idea?: string): string {
  const trimmed = idea?.trim();
  if (trimmed) {
    return [
      "Hola ChofoArtesanías, quisiera cotizar una creación personalizada:",
      "",
      `"${trimmed}"`,
      "",
      "Quedo atento(a) al valor estimado, tiempo de elaboración y detalles del anticipo del 50 %.",
    ].join("\n");
  }

  return "Hola ChofoArtesanías, tengo una idea para una creación personalizada y me gustaría cotizarla con ustedes.";
}
