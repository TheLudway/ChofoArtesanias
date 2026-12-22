import { describe, expect, test } from "bun:test";
import type { BolsaItem } from "./types";
import {
  buildBolsaMessage,
  buildCustomQuoteMessage,
  buildSingleProductMessage,
  buildWhatsappUrl,
  calculateBolsaSummary,
  formatColombianPhoneDisplay,
  formatCop,
  sanitizeWhatsappNumber,
} from "./whatsapp";

describe("whatsapp helpers", () => {
  test("formats COP amounts with Colombian separators", () => {
    expect(formatCop(20000)).toBe("$20.000 COP");
    expect(formatCop(65000, false)).toBe("$65.000");
  });

  test("sanitizes and formats Colombian WhatsApp numbers", () => {
    expect(sanitizeWhatsappNumber("+57 319 738-6632")).toBe("573197386632");
    expect(formatColombianPhoneDisplay("573197386632")).toBe("319 738 6632");
    expect(formatColombianPhoneDisplay("3124557099")).toBe("312 455 7099");
  });

  test("builds encoded wa.me URL", () => {
    const url = buildWhatsappUrl("+57 319 738 6632", "Hola mundo!");
    expect(url).toBe("https://wa.me/573197386632?text=Hola%20mundo!");
  });

  test("builds single product message with variant, quantity, and note", () => {
    const msg = buildSingleProductMessage({
      nombre: "Gorro Nutria Navideña",
      varianteNombre: "Niño",
      precioCop: 45000,
      cantidad: 2,
      nota: "En tonos azul y blanco",
    });
    expect(msg).toContain("2 x Gorro Nutria Navideña (Niño)");
    expect(msg).toContain("$90.000 COP");
    expect(msg).toContain("En tonos azul y blanco");
    expect(msg).toContain("Nequi o Bre-B");
  });

  test("calculates bolsa summary mixing fixed-price and quote-only items", () => {
    const items: BolsaItem[] = [
      {
        key: "a",
        productoId: "aretes-monstera",
        nombre: "Aretes Monstera",
        precioCop: 25000,
        cantidad: 2,
      },
      {
        key: "b",
        productoId: "bufanda",
        nombre: "Bufanda Tejida por Encargo",
        precioCop: null,
        cantidad: 1,
      },
    ];
    expect(calculateBolsaSummary(items)).toEqual({
      totalUnits: 3,
      fixedSubtotalCop: 50000,
      quoteOnlyCount: 1,
    });
  });

  test("builds bolsa message with subtotal and quote-only suffix", () => {
    const items: BolsaItem[] = [
      {
        key: "1",
        productoId: "aretes-margarita",
        nombre: "Aretes Margarita",
        precioCop: 20000,
        cantidad: 1,
      },
      {
        key: "2",
        productoId: "bufanda",
        nombre: "Bufanda Tejida por Encargo",
        precioCop: null,
        cantidad: 2,
        nota: "Tonos tierra",
      },
    ];
    const msg = buildBolsaMessage(items);
    expect(msg).toContain("1 x Aretes Margarita — $20.000 COP");
    expect(msg).toContain("2 x Bufanda Tejida por Encargo — Por cotizar");
    expect(msg).toContain("Nota: Tonos tierra");
    expect(msg).toContain(
      "Subtotal estimado: $20.000 COP + 2 productos por cotizar",
    );
    expect(msg).toContain("Nequi o Bre-B");
  });

  test("builds custom quote message", () => {
    expect(buildCustomQuoteMessage("Aretes de colibrí")).toContain(
      "Aretes de colibrí",
    );
    expect(buildCustomQuoteMessage("Aretes de colibrí")).toContain("50 %");
  });
});
