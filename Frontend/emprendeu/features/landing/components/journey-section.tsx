import { FlaskConical, Footprints, GraduationCap, Lightbulb, Rocket, TrendingUp, Wrench, type LucideIcon } from "lucide-react";

import { CTA, JOURNEY, PHASES, type PhaseIcon } from "../content";
import { JourneyTrack } from "./journey-track";
import { Container, LandingButton } from "./primitives";

const ICONS: Record<PhaseIcon, LucideIcon> = {
  idea: Lightbulb,
  validate: FlaskConical,
  build: Wrench,
  grow: TrendingUp,
  scale: Rocket,
  graduate: GraduationCap,
};

/**
 * Las tarjetas se separan del canal central (por donde corre la línea) media tarjeta más 3 rem; `--card-h` lo
 * fija `JourneyTrack`. Van como clases completas para que Tailwind las genere.
 */
const UP = "lg:motion-safe:-translate-y-[calc(var(--card-h)/2+3rem)]";
const DOWN = "lg:motion-safe:translate-y-[calc(var(--card-h)/2+3rem)]";

/**
 * «El camino»: las seis fases del emprendimiento como una tira horizontal que avanza con el scroll
 * (escritorio con movimiento). Las tarjetas alternan arriba y abajo de una línea que serpentea entre ellas y
 * se ilumina al avanzar (`JourneyTrack`); cada tarjeta se enciende cuando la luz la alcanza. En celular y con
 * «reducir movimiento» es una lista vertical con todas encendidas. Los textos son HTML real en ambos modos.
 */
export function JourneySection() {
  return (
    <section id="camino" aria-labelledby="camino-title" className="scroll-mt-0 bg-navy-950 text-white">
      <JourneyTrack label="Fases del emprendimiento">
        <div
          role="listitem"
          data-intro
          className="relative z-10 py-20 lg:motion-safe:mr-[6vw] lg:motion-safe:w-[min(48rem,76vw)] lg:motion-safe:shrink-0 lg:motion-safe:py-0"
        >
          <Container className="lg:motion-safe:px-0">
            <span className="text-sm font-semibold tracking-[.14em] text-sky uppercase">{JOURNEY.label}</span>
            <h2 id="camino-title" className="mt-4 font-heading text-[clamp(36px,6vw,84px)] leading-[0.98] font-bold tracking-[-.035em]">
              {JOURNEY.titleLines.map((line, i) => (
                <span key={line} className={i === JOURNEY.titleLines.length - 1 ? "block text-accent-bright" : "block"}>
                  {line}
                </span>
              ))}
            </h2>
            <p className="mt-7 max-w-[46ch] text-lg leading-relaxed text-on-navy-muted">{JOURNEY.text}</p>
            <span
              aria-hidden="true"
              className="mt-8 hidden text-sm font-semibold tracking-[.14em] text-on-navy-faint lg:motion-safe:inline-flex lg:motion-safe:items-center lg:motion-safe:gap-2"
            >
              <Footprints className="size-4" />
              {JOURNEY.hint}
            </span>
          </Container>
        </div>

        {PHASES.map((phase, index) => {
          const Icon = ICONS[phase.icon];
          const up = index % 2 === 0;
          return (
            <div
              key={phase.name}
              role="listitem"
              data-phase
              data-lit="false"
              className={`group/phase relative z-10 ml-2 border-l-2 border-white/15 py-5 pl-7 transition-colors duration-700 data-[lit=true]:border-accent-bright/70 lg:motion-safe:ml-0 lg:motion-safe:w-[min(32rem,64vw)] lg:motion-safe:shrink-0 lg:motion-safe:border-0 lg:motion-safe:p-0 ${
                up ? UP : DOWN
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute top-9 -left-[7px] size-3 rounded-full bg-white/30 transition-colors duration-500 group-data-[lit=true]/phase:bg-accent-bright lg:motion-safe:hidden"
              />
              <article className="relative flex h-full flex-col justify-end overflow-hidden rounded-3xl border border-white/15 bg-linear-to-br from-white/10 to-white/[.03] p-6 backdrop-blur-md transition-[transform,border-color,box-shadow,background-color] duration-700 ease-enter group-data-[lit=true]/phase:border-accent-bright/60 group-data-[lit=true]/phase:from-primary/30 group-data-[lit=true]/phase:shadow-glow-accent lg:motion-safe:h-[var(--card-h)] lg:motion-safe:group-data-[lit=true]/phase:-translate-y-3 lg:motion-safe:group-data-[lit=true]/phase:scale-[1.03] sm:p-7">
                <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-white/50 to-transparent" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-5 font-heading text-[5.5rem] leading-none font-black tracking-[-.06em] text-white/[.08] transition-colors duration-700 select-none group-data-[lit=true]/phase:text-accent-bright/15"
                >
                  {phase.numeral}
                </span>
                <span className="relative flex size-12 items-center justify-center rounded-2xl bg-primary/40 text-sky ring-1 ring-white/15 transition-[background-color,color,box-shadow] duration-700 group-data-[lit=true]/phase:bg-accent-bright/20 group-data-[lit=true]/phase:text-accent-bright group-data-[lit=true]/phase:shadow-[0_0_30px_4px_color-mix(in_oklab,var(--accent-bright)_55%,transparent)]">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <p className="mt-4 text-xs font-semibold tracking-[.14em] text-accent-bright uppercase">Fase {phase.numeral}</p>
                <h3 className="mt-1 font-heading text-[clamp(22px,2.4vw,28px)] leading-tight font-semibold tracking-[-.02em]">{phase.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-on-navy-muted">{phase.text}</p>
                <span aria-hidden="true" className="mt-4 flex gap-1.5">
                  {PHASES.map((p, i) => (
                    <span key={p.name} className={`h-1 flex-1 rounded-full ${i <= index ? "bg-accent-bright" : "bg-white/15"}`} />
                  ))}
                </span>
              </article>
            </div>
          );
        })}

        <div
          role="listitem"
          data-outro
          className="relative z-10 py-20 lg:motion-safe:ml-[6vw] lg:motion-safe:w-[min(40rem,70vw)] lg:motion-safe:shrink-0 lg:motion-safe:py-0"
        >
          <Container className="lg:motion-safe:px-0">
            <h2 className="font-heading text-[clamp(32px,5vw,64px)] leading-[1] font-bold tracking-[-.03em]">
              {JOURNEY.outroLines.map((line, i) =>
                i === JOURNEY.outroLines.length - 1 ? (
                  // Con movimiento empieza en blanco y se pinta de coral cuando la luz pasa por debajo (`--fill`).
                  <span
                    key={line}
                    data-fill
                    className="block text-accent-bright lg:motion-safe:bg-[linear-gradient(90deg,var(--accent-bright)_var(--fill,0px),white_var(--fill,0px))] lg:motion-safe:bg-clip-text lg:motion-safe:text-transparent"
                  >
                    {line}
                  </span>
                ) : (
                  <span key={line} className="block">
                    {line}
                  </span>
                ),
              )}
            </h2>
            <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-on-navy-muted">{JOURNEY.outroText}</p>
            <LandingButton href="/apply" size="lg" className="mt-9">
              {CTA.apply}
            </LandingButton>
          </Container>
        </div>
      </JourneyTrack>
    </section>
  );
}
