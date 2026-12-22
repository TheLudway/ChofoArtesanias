import { buildWhatsappUrl } from "../domain/whatsapp";
import { WhatsAppIcon } from "./Icons";

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  hidden: boolean;
}

export function FloatingWhatsApp({
  whatsappNumber,
  hidden,
}: FloatingWhatsAppProps) {
  if (hidden) return null;

  const url = buildWhatsappUrl(
    whatsappNumber,
    "Hola ChofoArtesanías, quiero hacer una consulta sobre sus productos.",
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp a ChofoArtesanías"
      className="fixed bottom-10 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 bg-whatsapp hover:bg-whatsapp-dark text-paper text-sm font-medium border border-whatsapp-dark transition-colors"
    >
      <WhatsAppIcon className="w-4 h-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
