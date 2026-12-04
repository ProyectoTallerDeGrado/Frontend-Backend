"use client";

import { Manrope } from "next/font/google";

import { ESSENTIALS } from "../content";
import { useEssentialsScroll } from "../hooks/use-essentials-scroll";
import { Container } from "./primitives";

/** Tipografía gigante de esta sección (solo el peso 800). */
const manrope = Manrope({ subsets: ["latin"], weight: "800", variable: "--font-manrope", display: "swap" });

/** Satélites de la órbita: anillo (radio), ángulo inicial y color. Sin etiquetas. */
const DOTS = [
  { r: 150, a: 30, fill: "var(--accent-bright)" },
  { r: 150, a: 210, fill: "var(--primary)" },
  { r: 225, a: 120, fill: "var(--navy-950)" },
  { r: 225, a: 300, fill: "var(--sky)" },
  { r: 290, a: 70, fill: "var(--primary)" },
] as const;

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: 300 + r * Math.sin(a), y: 300 - r * Math.cos(a) };
};

/** Órbita semitransparente (como la del hero) detrás de las escenas; gira sola despacio y con el scroll. */
function EssentialsOrbit() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 hidden w-[min(680px,120vw)] -translate-1/2 group-data-[mode=scroll]/ess:block"
    >
      <div data-ess-orbit className="aspect-square w-full opacity-60">
        <svg viewBox="0 0 600 600" className="size-full overflow-visible">
          {[150, 225, 290].map((r, i) => (
            <circle
              key={r}
              cx="300"
              cy="300"
              r={r}
              fill="none"
              stroke="var(--primary)"
              strokeOpacity={i === 1 ? 0.22 : 0.14}
              strokeWidth="1.5"
              strokeDasharray={i === 1 ? "4 9" : undefined}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <circle data-ess-core cx="300" cy="300" r="62" fill="var(--primary)" fillOpacity=".1" />
          <g className="landing-ambient origin-center animate-[spin_90s_linear_infinite] [transform-box:view-box]">
            {DOTS.map((d, i) => {
              const at = polar(d.r, d.a);
              return <circle key={i} cx={at.x.toFixed(1)} cy={at.y.toFixed(1)} r="8" fill={d.fill} />;
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * «Lo que necesitas saber»: con movimiento, un escenario fijado de tipografía gigante (`useEssentialsScroll`,
 * GSAP + ScrollTrigger) que pasa por cinco escenas y cierra con el núcleo de la órbita creciendo en navy y «TÚ.».
 * Sin movimiento (o con «Pausar animaciones»), la misma información en una lista estática y el cierre debajo.
 * Las clases `group-data-[mode=scroll]/ess:` solo aplican cuando la animación está activa.
 */
export function Essentials() {
  const ref = useEssentialsScroll<HTMLElement>();
  const big = "[font-family:var(--font-manrope)] font-extrabold tracking-[-.045em]";

  return (
    <section
      ref={ref}
      id="esencial"
      aria-labelledby="esencial-title"
      className={`${manrope.variable} group/ess relative scroll-mt-0 overflow-x-clip bg-white text-navy-950`}
    >
      <div
        data-ess-stage
        className="relative pt-24 sm:pt-28 group-data-[mode=scroll]/ess:h-[100svh] group-data-[mode=scroll]/ess:overflow-hidden group-data-[mode=scroll]/ess:py-0"
      >
        <EssentialsOrbit />

        <Container className="relative group-data-[mode=scroll]/ess:h-full">
          <div className="text-center group-data-[mode=scroll]/ess:absolute group-data-[mode=scroll]/ess:inset-x-0 group-data-[mode=scroll]/ess:top-24">
            <h2
              id="esencial-title"
              className="font-heading text-[clamp(32px,4.4vw,56px)] leading-[1.02] font-bold tracking-[-.03em] group-data-[mode=scroll]/ess:font-sans group-data-[mode=scroll]/ess:text-sm group-data-[mode=scroll]/ess:font-semibold group-data-[mode=scroll]/ess:tracking-[.2em] group-data-[mode=scroll]/ess:text-primary group-data-[mode=scroll]/ess:uppercase"
            >
              {ESSENTIALS.title}
            </h2>
            <p className="mt-3 text-lg text-muted-foreground group-data-[mode=scroll]/ess:sr-only">{ESSENTIALS.lead}</p>
          </div>

          <ol className="mt-14 grid gap-14 text-center sm:grid-cols-2 lg:grid-cols-3 group-data-[mode=scroll]/ess:mt-0 group-data-[mode=scroll]/ess:block">
            {ESSENTIALS.scenes.map((scene) => (
              <li
                key={scene.big}
                data-ess-scene
                className="flex flex-col items-center group-data-[mode=scroll]/ess:absolute group-data-[mode=scroll]/ess:inset-0 group-data-[mode=scroll]/ess:justify-center group-data-[mode=scroll]/ess:px-4"
              >
                {/* Máscara: el texto gigante entra y sale por el borde de su caja. */}
                <span className="block overflow-hidden px-[.06em] pt-[.18em] pb-[.06em]">
                  <span
                    data-ess-big
                    className={`${big} block text-[clamp(52px,8vw,96px)] leading-[.95] group-data-[mode=scroll]/ess:text-[clamp(72px,17vw,230px)] group-data-[mode=scroll]/ess:leading-[.9]`}
                  >
                    {scene.big}
                  </span>
                </span>
                <span data-ess-copy className="mt-4 block group-data-[mode=scroll]/ess:mt-8">
                  <span className="block font-heading text-[clamp(20px,2.4vw,32px)] leading-tight font-bold tracking-[-.02em]">
                    {scene.title}
                  </span>
                  <span className="mx-auto mt-2 block max-w-[44ch] text-[clamp(15px,1.4vw,18px)] leading-relaxed text-muted-foreground">
                    {scene.text}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Container>

        {/* Línea coral de avance, con un punto por escena. */}
        <div
          data-ess-progress
          aria-hidden="true"
          className="absolute bottom-10 left-1/2 hidden w-[min(26rem,70vw)] -translate-x-1/2 group-data-[mode=scroll]/ess:block"
        >
          <div className="relative h-0.5 rounded-full bg-navy-950/10">
            <div data-ess-fill className="absolute inset-0 origin-left scale-x-0 rounded-full bg-accent-bright" />
            {ESSENTIALS.scenes.map((scene, k) => (
              <span
                key={scene.big}
                data-ess-dot
                style={{ left: `${(k / (ESSENTIALS.scenes.length - 1)) * 100}%` }}
                className="absolute top-1/2 size-3 -translate-1/2 rounded-full border-2 border-white bg-navy-950/20 transition-colors duration-300 data-[lit=true]:bg-accent-bright"
              />
            ))}
          </div>
        </div>

        {/*
          Cierre: «TÚ.» dentro de un círculo de borde coral sobre navy; de su base sale la línea coral que sigue por
          «Cómo postular» (`apply-path.tsx`). Con movimiento, el navy cubre el escenario desde el núcleo; si no, va debajo.
        */}
        <div
          data-ess-final
          className="relative mt-20 flex flex-col items-center bg-navy-950 px-4 pt-20 text-center text-white group-data-[mode=scroll]/ess:invisible group-data-[mode=scroll]/ess:absolute group-data-[mode=scroll]/ess:inset-0 group-data-[mode=scroll]/ess:m-0 group-data-[mode=scroll]/ess:justify-center group-data-[mode=scroll]/ess:p-0"
        >
          <div
            data-ess-ring
            className="flex aspect-square w-[min(76svh,86vw)] flex-col items-center justify-center rounded-full border-[3px] border-accent-bright bg-white/[.03] px-[8%]"
          >
            {/* La tilde de «Ú» sobresale de la línea: la máscara (con el mismo tamaño de letra) deja aire arriba. */}
            <span className="block overflow-hidden px-[.06em] pt-[.22em] pb-[.06em] text-[clamp(72px,min(15vw,22svh),220px)] leading-[.9]">
              <span data-ess-final-big className={`${big} block text-accent-bright`}>
                {ESSENTIALS.final.big}
              </span>
            </span>
            <span
              data-ess-final-copy
              className="mt-4 block max-w-[20ch] font-heading text-[clamp(16px,2vw,26px)] leading-snug font-semibold tracking-[-.01em]"
            >
              {ESSENTIALS.final.text}
            </span>
          </div>
          <span
            data-ess-stem
            aria-hidden="true"
            className="block h-20 w-[3px] origin-top bg-accent-bright group-data-[mode=scroll]/ess:absolute group-data-[mode=scroll]/ess:top-[calc(50%+min(38svh,43vw))] group-data-[mode=scroll]/ess:bottom-0 group-data-[mode=scroll]/ess:left-[calc(50%-1.5px)] group-data-[mode=scroll]/ess:h-auto"
          />
        </div>
      </div>
    </section>
  );
}
