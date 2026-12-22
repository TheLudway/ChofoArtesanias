import { useState } from "react";
import { ChevronDownIcon } from "./Icons";

const FAQS = [
  {
    q: "¿Qué métodos de pago aceptan?",
    a: "Recibimos pagos por Nequi y Bre-B. Al confirmar tu pedido por WhatsApp te compartimos los datos exactos junto con el valor del envío según tu destino.",
  },
  {
    q: "¿Cómo funciona el anticipo en Creaciones Personalizadas?",
    a: "Para iniciar la elaboración de piezas personalizadas solicitamos un anticipo del 50 %. El saldo restante, junto con el costo del envío, se cancela antes del despacho.",
  },
  {
    q: "¿Cómo realizan las entregas y envíos?",
    a: "Realizamos entregas locales mediante aplicaciones de domicilio y envíos nacionales a través de transportadoras, según la disponibilidad en tu ubicación. El envío es asumido por el cliente y se despacha una vez confirmado el pago total.",
  },
  {
    q: "¿Puedo personalizar colores y tamaños?",
    a: "Sí. Nuestros gorros, bufandas, aretes y piezas especiales pueden adaptarse en color, tamaño y detalles según disponibilidad de materiales. Los precios publicados corresponden al diseño base.",
  },
  {
    q: "¿Cómo debo cuidar las prendas y aretes tejidos?",
    a: "Recomendamos lavar a mano con agua fría y jabón suave, sin retorcer, y secar a la sombra sobre una superficie plana para conservar la forma y la textura de la lana hipoalergénica.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="preguntas" className="border-b border-hairline bg-canvas">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
            Información útil
          </p>
          <h2 className="text-3xl sm:text-4xl text-ink">
            Preguntas frecuentes
          </h2>
        </div>

        <div className="border-t border-hairline-strong divide-y divide-hairline">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer"
                >
                  <span className="font-serif text-[22px] sm:text-2xl text-ink leading-snug">
                    {item.q}
                  </span>
                  <ChevronDownIcon
                    className={`w-5 h-5 text-olive shrink-0 transition-transform duration-300 ease-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-5 pr-8 text-sm sm:text-[15px] leading-relaxed text-ink-muted">
                      {item.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
