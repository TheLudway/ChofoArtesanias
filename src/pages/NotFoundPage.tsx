import { Link } from "../router";

export function NotFoundPage() {
  return (
    <section className="bg-canvas border-b border-hairline">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-24 text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-olive mb-3">
          Error 404
        </p>
        <h1 className="text-4xl sm:text-5xl text-ink mb-4">
          Página no encontrada
        </h1>
        <p className="text-sm sm:text-base text-ink-muted leading-relaxed mb-8">
          La dirección que buscas no existe o fue movida. Puedes volver al
          inicio o explorar nuestro catálogo de productos hechos a mano.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-olive hover:bg-olive-dark text-paper text-sm font-medium transition-colors"
          >
            Volver al inicio
          </Link>
          <Link
            to="/catalogo"
            className="inline-flex items-center justify-center px-6 py-3 border border-hairline-strong bg-paper hover:bg-linen text-ink text-sm font-medium transition-colors"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    </section>
  );
}
