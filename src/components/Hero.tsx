import { buildWhatsappUrl } from "../domain/whatsapp";
import { Link } from "../router";
import { WhatsAppIcon } from "./Icons";

interface HeroProps {
  whatsappNumber: string;
}

export function Hero({ whatsappNumber }: HeroProps) {
  const generalWaUrl = buildWhatsappUrl(
    whatsappNumber,
    "Hola ChofoArtesanías, me gustaría conocer más sobre sus productos hechos a mano.",
  );

  return (
    <section
      id="inicio"
      className="border-b border-hairline bg-canvas"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col items-start animate-fade-up">
          <img
            src="/images/logo.webp"
            alt="ChofoArtesanías — Detalles que nacen del corazón"
            className="w-56 sm:w-64 lg:w-72 h-auto mb-6 select-none"
          />

          <p className="text-xs uppercase tracking-[0.18em] text-olive mb-3">
            Hecho a mano en Colombia · Mamá e hija
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] text-ink mb-5">
            Detalles que nacen del corazón
          </h1>

          <p className="text-base sm:text-[17px] leading-relaxed text-ink-muted max-w-xl mb-8">
            Aretes tejidos, gorros en lana hipoalergénica, bufandas por encargo
            y creaciones personalizadas elaboradas a mano en croché, miyuki y
            porcelanicrón.
          </p>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <Link
              to="/catalogo"
              className="inline-flex items-center justify-center px-6 py-3 bg-olive hover:bg-olive-dark text-paper text-sm font-medium transition-colors"
            >
              Explorar catálogo
            </Link>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-hairline-strong bg-paper hover:bg-linen text-ink text-sm font-medium transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-whatsapp" />
              Pedir por WhatsApp
            </a>
          </div>
        </div>

        <div
          className="lg:col-span-6 grid grid-cols-12 gap-3 sm:gap-4 animate-fade-up"
          style={{ animationDelay: "100ms" }}
        >
          <div className="col-span-7 border border-hairline bg-paper p-2">
            <div className="aspect-[3/4] overflow-hidden bg-linen">
              <img
                src="/images/gorro-nutria-1.webp"
                alt="Gorro tejido a rayas verdes con aplique artesanal de nutria navideña"
                className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
              />
            </div>
            <p className="mt-2 px-1 text-xs text-ink-muted flex items-center justify-between gap-2">
              <span>Gorro Nutria Navideña</span>
              <span className="tabular-nums">Croché</span>
            </p>
          </div>

          <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
            <div className="border border-hairline bg-paper p-2">
              <div className="aspect-[4/3] overflow-hidden bg-linen">
                <img
                  src="/images/aretes-monstera.webp"
                  alt="Aretes tejidos de hoja monstera en verde oliva y crema"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
                />
              </div>
              <p className="mt-2 px-1 text-xs text-ink-muted">Aretes Monstera</p>
            </div>

            <div className="border border-hairline bg-paper p-2">
              <div className="aspect-[4/3] overflow-hidden bg-linen">
                <img
                  src="/images/bufanda-pastel-1.webp"
                  alt="Bufanda tejida a mano en tonos pastel blanco, rosa y lila"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
                />
              </div>
              <p className="mt-2 px-1 text-xs text-ink-muted">
                Bufandas por encargo
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
