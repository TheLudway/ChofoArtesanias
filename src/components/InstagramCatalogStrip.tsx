import { DownloadIcon, InstagramIcon } from "./Icons";

interface InstagramCatalogStripProps {
  instagramHandle: string;
  catalogPdfUrl: string;
}

export function InstagramCatalogStrip({
  instagramHandle,
  catalogPdfUrl,
}: InstagramCatalogStripProps) {
  return (
    <section className="border-b border-hairline bg-linen">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-olive mb-1.5">
            Muy pronto nuevas actualizaciones
          </p>
          <h2 className="text-2xl sm:text-3xl text-ink">
            Síguenos en Instagram o guarda el catálogo en PDF
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            Publicamos nuevas colecciones y creaciones personalizadas en{" "}
            <span className="text-ink font-medium">@{instagramHandle}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={`https://instagram.com/${instagramHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-paper border border-hairline-strong hover:bg-canvas text-ink text-sm font-medium transition-colors"
          >
            <InstagramIcon className="w-4 h-4 text-chestnut" />
            @{instagramHandle}
          </a>
          <a
            href={catalogPdfUrl}
            download="Catalogo-ChofoArtesanias.pdf"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-olive hover:bg-olive-dark text-paper text-sm font-medium transition-colors"
          >
            <DownloadIcon className="w-4 h-4" />
            Descargar PDF
          </a>
        </div>
      </div>
    </section>
  );
}
