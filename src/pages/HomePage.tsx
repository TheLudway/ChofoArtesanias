import { Hero } from "../components/Hero";
import { InstagramCatalogStrip } from "../components/InstagramCatalogStrip";
import { Reveal } from "../components/Reveal";
import { buildProductPath } from "../domain/router";
import type { AppConfig, CatalogData } from "../domain/types";
import { formatProductoBasePrice } from "../domain/whatsapp";
import { Link } from "../router";

interface HomePageProps {
  catalog: CatalogData;
  config: AppConfig;
}

export function HomePage({ catalog, config }: HomePageProps) {
  const destacados = catalog.productos.filter((p) => p.destacado).slice(0, 3);

  return (
    <>
      <Hero whatsappNumber={config.whatsappNumber} />

      {/* Featured products */}
      <section className="border-b border-hairline bg-paper">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-hairline">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
                Selección del taller
              </p>
              <h2 className="text-3xl sm:text-4xl text-ink">
                Piezas destacadas
              </h2>
            </div>
            <Link
              to="/catalogo"
              className="text-sm text-chestnut hover:text-chestnut-dark border-b border-chestnut pb-0.5 self-start sm:self-auto transition-colors"
            >
              Ver todo el catálogo →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destacados.map((producto, idx) => {
              const productPath = buildProductPath(producto);
              return (
                <Reveal key={producto.id} delayMs={idx * 60} className="h-full">
                  <article className="h-full bg-canvas border border-hairline hover:-translate-y-0.5 hover:border-hairline-strong transition-all duration-300 flex flex-col">
                    <Link
                      to={productPath}
                      className="block w-full text-left group"
                      aria-label={`Ver detalles de ${producto.nombre}`}
                    >
                      <div className="aspect-[4/4.2] overflow-hidden bg-linen border-b border-hairline">
                        <img
                          src={producto.imagenes[0]}
                          alt={`${producto.nombre} — hecho a mano en ${producto.tecnica} por ChofoArtesanías`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </Link>
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-xs text-ink-muted mb-1">
                        {producto.tecnica}
                      </p>
                      <Link to={productPath} className="text-left">
                        <h3 className="text-2xl text-ink hover:text-chestnut transition-colors">
                          {producto.nombre}
                        </h3>
                      </Link>
                      <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink tabular-nums">
                          {formatProductoBasePrice(producto)}
                        </span>
                        <Link
                          to={productPath}
                          className="text-xs font-medium text-olive hover:text-olive-dark underline underline-offset-4"
                        >
                          Ver detalle
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              to="/catalogo"
              className="inline-flex items-center justify-center px-7 py-3 bg-olive hover:bg-olive-dark text-paper text-sm font-medium transition-colors"
            >
              Ver todo el catálogo
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial previews linking to subpages */}
      <section className="border-b border-hairline bg-canvas">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <Reveal delayMs={0} className="h-full">
            <article className="h-full bg-paper border border-hairline hover:-translate-y-0.5 hover:border-hairline-strong transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
                  Sobre medida
                </p>
                <h2 className="text-3xl text-ink mb-3">
                  Creaciones Personalizadas
                </h2>
                <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
                  Adaptamos colores, tamaños y figuras en croché, miyuki o
                  porcelanicrón. Manejamos un anticipo del 50 % para iniciar tu
                  encargo.
                </p>
              </div>
              <Link
                to="/personalizadas"
                className="text-sm font-medium text-chestnut hover:text-chestnut-dark border-b border-chestnut pb-0.5 self-start transition-colors"
              >
                Explorar personalizadas →
              </Link>
            </article>
          </Reveal>

          <Reveal delayMs={80} className="h-full">
            <article className="h-full bg-paper border border-hairline hover:-translate-y-0.5 hover:border-hairline-strong transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
                  Nuestras manos
                </p>
                <h2 className="text-3xl text-ink mb-3">
                  Elsa y Sofía — Quiénes somos
                </h2>
                <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
                  Un emprendimiento de mamá e hija nacido del amor por crear
                  detalles hechos a mano inspirados en la naturaleza y nuestro
                  entorno.
                </p>
              </div>
              <Link
                to="/nosotras"
                className="text-sm font-medium text-chestnut hover:text-chestnut-dark border-b border-chestnut pb-0.5 self-start transition-colors"
              >
                Conocer nuestra historia →
              </Link>
            </article>
          </Reveal>
        </div>

        <Reveal
          delayMs={60}
          className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 sm:pb-20"
        >
          <div className="border border-hairline bg-linen px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-ink-muted leading-relaxed">
              <strong className="text-ink font-medium">
                Pedidos por WhatsApp:
              </strong>{" "}
              pagos directos por Nequi y Bre-B, entregas locales por domicilio y
              envíos nacionales por transportadoras.
            </p>
            <Link
              to="/como-pedir"
              className="text-sm font-medium text-olive hover:text-olive-dark whitespace-nowrap border-b border-olive pb-0.5 self-start sm:self-auto transition-colors"
            >
              Ver cómo pedir →
            </Link>
          </div>
        </Reveal>
      </section>

      <InstagramCatalogStrip
        instagramHandle={config.instagramHandle}
        catalogPdfUrl={config.catalogPdfUrl}
      />
    </>
  );
}
