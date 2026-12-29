import { LinkedInIcon } from "./Icons";
import { Reveal } from "./Reveal";

const TECNICAS = [
  {
    nombre: "Croché",
    detalle:
      "Aretes, gorros en lana hipoalergénica y bufandas elaboradas punto por punto por encargo.",
  },
  {
    nombre: "Miyuki",
    detalle:
      "Tejido minucioso en mostacillas calibradas disponible bajo pedido y en diseños personalizados.",
  },
  {
    nombre: "Porcelanicrón",
    detalle:
      "Modelado a mano para detalles temáticos, figuras pequeñas y creaciones especiales.",
  },
];

export function AboutSection() {
  return (
    <section id="nosotras" className="border-b border-hairline bg-paper">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Reveal className="lg:col-span-6 grid grid-cols-12 gap-3 sm:gap-4 items-end">
            <figure className="col-span-7 border border-hairline bg-canvas p-2">
              <div className="aspect-[4/3] overflow-hidden bg-linen">
                <img
                  src="/images/nosotras-juntas.webp"
                  alt="Elsa (mamá) y Sofía (hija), creadoras de ChofoArtesanías"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-out hover:scale-[1.02]"
                />
              </div>
              <figcaption className="mt-2 px-1 text-xs text-ink-muted">
                Elsa (mamá) y Sofía (hija)
              </figcaption>
            </figure>

            <figure className="col-span-5 border border-hairline bg-canvas p-2">
              <div className="aspect-[3/4] overflow-hidden bg-linen">
                <img
                  src="/images/sofia-tejiendo.webp"
                  alt="Sofía trabajando en una pieza artesanal"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-out hover:scale-[1.02]"
                />
              </div>
              <figcaption className="mt-2 px-1 text-xs text-ink-muted">
                Sofía tejiendo en el taller
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
              Conócenos · Nuestras manos
            </p>
            <h1 className="text-3xl sm:text-5xl text-ink mb-4">
              Quiénes somos
            </h1>
            <p className="text-[15px] leading-relaxed text-ink-muted mb-3">
              Somos un emprendimiento de mamá e hija que nació del amor por
              crear y hacer realidad nuestras ideas. En ChofoArtesanías nos
              inspira nuestro entorno, la naturaleza, las maravillas de nuestro
              país y todas esas pequeñas cosas que despiertan nuestra
              curiosidad.
            </p>
            <p className="text-[15px] leading-relaxed text-ink-muted mb-6">
              Encontramos en cada detalle una oportunidad para imaginar,
              experimentar y crear productos hechos a mano que transmitan
              alegría, identidad y dedicación.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-y border-hairline">
              <div className="flex flex-col">
                <h2 className="text-xl text-chestnut">Sofía Ojeda</h2>
                <p className="text-xs uppercase tracking-[0.12em] text-ink-muted mt-0.5">
                  Hija · Fundadora y creadora artesanal
                </p>
                <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
                  Ingeniera ambiental de la Universidad de Bogotá Jorge Tadeo
                  Lozano, vinculada a proyectos de cartografía colaborativa,
                  análisis espacial y monitoreo ambiental (OpenStreetMap
                  Colombia / AC3). Esa conexión con la naturaleza y el
                  territorio también inspira cada pieza del taller.
                </p>
                <a
                  href="https://www.linkedin.com/in/chofojeda/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-olive hover:text-olive-dark underline underline-offset-4 self-start transition-colors"
                >
                  <LinkedInIcon className="w-3.5 h-3.5" />
                  LinkedIn · chofojeda
                </a>
              </div>
              <div className="flex flex-col">
                <h2 className="text-xl text-chestnut">Elsa</h2>
                <p className="text-xs uppercase tracking-[0.12em] text-ink-muted mt-0.5">
                  Mamá · Co-fundadora y maestra tejedora
                </p>
                <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
                  Contadora de la Universidad Antonio Nariño, profesionalmente trabaja
                  en el Consejo Superior de la Judicatura — Dirección
                  Ejecutiva de Administración Judicial. En el taller es la
                  maestra tejedora detrás de las prendas en croché y lana
                  hipoalergénica, aportando oficio, dedicación y cuidado en cada
                  puntada.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.16em] text-olive mb-3">
                Nuestras técnicas principales
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {TECNICAS.map((tec) => (
                  <div key={tec.nombre}>
                    <dt className="font-serif text-lg text-ink font-semibold">
                      {tec.nombre}
                    </dt>
                    <dd className="text-xs text-ink-muted leading-relaxed mt-0.5">
                      {tec.detalle}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
