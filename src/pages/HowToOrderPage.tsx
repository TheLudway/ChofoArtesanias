import { HowToOrderSection } from "../components/HowToOrderSection";
import { Link } from "../router";

export function HowToOrderPage() {
  return (
    <>
      <HowToOrderSection />

      <section className="bg-paper border-b border-hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl text-ink">
              ¿Listo para armar tu pedido?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Explora nuestros diseños tejidos o revisa las preguntas
              frecuentes sobre tiempos, envíos y cuidados.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/catalogo"
              className="inline-flex items-center justify-center px-5 py-2.5 bg-olive hover:bg-olive-dark text-paper text-sm font-medium transition-colors"
            >
              Ir al catálogo
            </Link>
            <Link
              to="/preguntas"
              className="inline-flex items-center justify-center px-5 py-2.5 border border-hairline-strong bg-canvas hover:bg-linen text-ink text-sm font-medium transition-colors"
            >
              Preguntas frecuentes
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
