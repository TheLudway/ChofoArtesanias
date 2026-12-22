import { ROUTES } from "../domain/router";
import type { AppConfig } from "../domain/types";
import {
  buildWhatsappUrl,
  formatColombianPhoneDisplay,
} from "../domain/whatsapp";
import { Link } from "../router";
import { DownloadIcon, InstagramIcon, WhatsAppIcon } from "./Icons";

interface FooterProps {
  config: AppConfig;
}

export function Footer({ config }: FooterProps) {
  const primaryDisplay = formatColombianPhoneDisplay(config.whatsappNumber);
  const secondaryDisplay = formatColombianPhoneDisplay(
    config.whatsappSecondaryNumber,
  );
  const primaryWaUrl = buildWhatsappUrl(
    config.whatsappNumber,
    "Hola ChofoArtesanías, quiero hacer una consulta.",
  );
  const secondaryWaUrl = buildWhatsappUrl(
    config.whatsappSecondaryNumber,
    "Hola ChofoArtesanías, quiero hacer una consulta.",
  );

  return (
    <footer id="contacto" className="bg-canvas text-ink">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <img
              src="/images/favicon.png"
              alt=""
              className="w-9 h-9 object-contain"
            />
            <span className="font-serif text-2xl font-semibold text-chestnut">
              ChofoArtesanías
            </span>
          </Link>
          <p className="text-sm text-ink-muted leading-relaxed max-w-sm">
            Detalles que nacen del corazón. Emprendimiento artesanal de Elsa y
            Sofía, dedicado a piezas hechas a mano en croché, miyuki y
            porcelanicrón.
          </p>
        </div>

        <div className="md:col-span-4">
          <h3 className="text-xs font-sans uppercase tracking-[0.16em] text-olive mb-3">
            Contacto y pedidos
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a
                href={primaryWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-ink hover:text-whatsapp transition-colors tabular-nums"
              >
                <WhatsAppIcon className="w-4 h-4 text-whatsapp" />
                {primaryDisplay}
                <span className="text-xs text-ink-muted">(Principal)</span>
              </a>
            </li>
            <li>
              <a
                href={secondaryWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-ink-muted hover:text-whatsapp transition-colors tabular-nums"
              >
                <WhatsAppIcon className="w-4 h-4 text-olive" />
                {secondaryDisplay}
              </a>
            </li>
            <li>
              <a
                href={`https://instagram.com/${config.instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-ink-muted hover:text-chestnut transition-colors"
              >
                <InstagramIcon className="w-4 h-4 text-chestnut" />
                @{config.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={config.catalogPdfUrl}
                download="Catalogo-ChofoArtesanias.pdf"
                className="inline-flex items-center gap-2 text-ink-muted hover:text-ink transition-colors"
              >
                <DownloadIcon className="w-4 h-4 text-olive" />
                Catálogo PDF
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-xs font-sans uppercase tracking-[0.16em] text-olive mb-3">
            Páginas
          </h3>
          <ul className="space-y-2 text-sm text-ink-muted">
            {ROUTES.map((route) => (
              <li key={route.path}>
                <Link
                  to={route.path}
                  className="hover:text-ink transition-colors"
                >
                  {route.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <p>
            © {new Date().getFullYear()} ChofoArtesanías.{" "}
            <a
              href="https://www.ludwigalvarado.me"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-ink transition-colors"
            >
              Hecho por Ludwig Alvarado
            </a>
          </p>
          <p>Pagos por Nequi y Bre-B · Envíos locales y nacionales</p>
        </div>
      </div>
    </footer>
  );
}
