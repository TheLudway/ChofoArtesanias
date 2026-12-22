import { FaqSection } from "../components/FaqSection";
import { WhatsAppIcon } from "../components/Icons";
import { buildWhatsappUrl } from "../domain/whatsapp";

interface FaqPageProps {
  whatsappNumber: string;
}

export function FaqPage({ whatsappNumber }: FaqPageProps) {
  const waUrl = buildWhatsappUrl(
    whatsappNumber,
    "Hola ChofoArtesanías, tengo una pregunta sobre sus productos o envíos.",
  );

  return (
    <>
      <FaqSection />
      <section className="bg-linen border-b border-hairline">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h2 className="text-2xl text-ink">¿Tienes otra pregunta?</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Escríbenos directamente y te respondemos con gusto sobre colores,
              envíos o pedidos personalizados.
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-whatsapp hover:bg-whatsapp-dark text-paper text-sm font-medium shrink-0 transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4" />
            Preguntar por WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
