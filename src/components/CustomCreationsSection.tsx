import { useState } from "react";
import type { CreacionPersonalizadaItem } from "../domain/types";
import { buildCustomQuoteMessage, buildWhatsappUrl } from "../domain/whatsapp";
import { WhatsAppIcon } from "./Icons";
import { Reveal } from "./Reveal";

interface CustomCreationsSectionProps {
  items: CreacionPersonalizadaItem[];
  whatsappNumber: string;
  showIdeaInput?: boolean;
}

export function CustomCreationsSection({
  items,
  whatsappNumber,
  showIdeaInput = false,
}: CustomCreationsSectionProps) {
  const [idea, setIdea] = useState("");
  const quoteUrl = buildWhatsappUrl(
    whatsappNumber,
    buildCustomQuoteMessage(idea),
  );

  return (
    <section
      id="personalizadas"
      className="border-b border-hairline bg-linen"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
                Sobre medida
              </p>
              <h1 className="text-3xl sm:text-5xl text-ink mb-4">
                Creaciones Personalizadas
              </h1>
              <p className="text-[15px] leading-relaxed text-ink-muted mb-4">
                ¿Tienes una idea en mente? Cuéntanos los colores, el tamaño o el
                personaje que imaginas. Nos encanta convertir ideas cotidianas en
                piezas únicas en croché, miyuki o modelado en porcelanicrón.
              </p>

              <div className="my-6 p-4 bg-paper border border-hairline border-l-4 border-l-chestnut">
                <p className="text-xs uppercase tracking-[0.14em] text-chestnut font-medium mb-1">
                  Anticipo del 50 %
                </p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Para iniciar la elaboración de cualquier Creación Personalizada
                  manejamos un anticipo del 50 %. El saldo restante y el envío se
                  confirman antes del despacho.
                </p>
              </div>

              {showIdeaInput && (
                <div className="mb-4">
                  <label
                    htmlFor="custom-idea-input"
                    className="block text-xs uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                  >
                    Cuéntanos tu idea (opcional)
                  </label>
                  <textarea
                    id="custom-idea-input"
                    rows={3}
                    maxLength={280}
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="Ej.: aretes de colibrí en tonos verde y dorado, o un gorro con aplique de mascota..."
                    className="w-full px-3 py-2.5 text-sm bg-paper border border-hairline-strong text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-olive resize-y"
                  />
                </div>
              )}

              <a
                href={quoteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-whatsapp hover:bg-whatsapp-dark text-paper text-sm font-medium transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Cotizar mi idea por WhatsApp
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {items.map((item, idx) => (
              <Reveal
                key={item.id}
                delayMs={idx * 70}
                className={idx === 0 ? "sm:col-span-2" : ""}
              >
                <article className="h-full bg-paper border border-hairline hover:border-hairline-strong transition-colors duration-300 flex flex-col">
                  <div
                    className={`${
                      idx === 0 ? "aspect-[16/9] sm:aspect-[2/1]" : "aspect-[4/3]"
                    } bg-linen overflow-hidden border-b border-hairline`}
                  >
                    <img
                      src={item.imagenes[0]}
                      alt={item.titulo}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full transition-transform duration-500 ease-out hover:scale-[1.02] ${
                        idx < 2 ? "object-contain p-3" : "object-cover"
                      }`}
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs uppercase tracking-[0.14em] text-olive mb-1">
                      {item.tecnica}
                    </p>
                    <h2 className="text-xl text-ink">{item.titulo}</h2>
                    <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                      {item.descripcion}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
