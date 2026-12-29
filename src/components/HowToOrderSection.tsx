import { ORDER_STEPS } from "../data/content";
import { Reveal } from "./Reveal";

export function HowToOrderSection() {
  return (
    <section id="como-pedir" className="border-b border-hairline bg-canvas">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="pb-8 border-b border-hairline flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-olive mb-2">
              A tomar en cuenta
            </p>
            <h1 className="text-3xl sm:text-5xl text-ink">Cómo pedir</h1>
          </div>
          <p className="text-sm text-ink-muted max-w-md leading-relaxed">
            Pagos directos y sin intermediarios por{" "}
            <strong className="text-ink font-medium">Nequi</strong> y{" "}
            <strong className="text-ink font-medium">Bre-B</strong>. El costo
            del envío es asumido por el cliente y se calcula según el destino.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:gap-px sm:bg-hairline border-b sm:border border-hairline mt-0 sm:mt-8">
          {ORDER_STEPS.map((step, idx) => (
            <li
              key={step.number}
              className="py-7 sm:p-6 bg-canvas sm:bg-paper flex flex-col"
            >
              <Reveal delayMs={idx * 60}>
                <span className="block font-serif text-3xl text-chestnut leading-none mb-4 tabular-nums">
                  {step.number}
                </span>
                <h2 className="text-[22px] text-ink mb-2 leading-snug">
                  {step.title}
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {step.body}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
