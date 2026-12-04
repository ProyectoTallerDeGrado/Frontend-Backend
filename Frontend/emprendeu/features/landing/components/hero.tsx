"use client";

import { APP_DOWNLOAD_URL, CTA } from "../content";
import { useHeroMorph } from "../hooks/use-hero-morph";
import { OrbitSystem } from "./orbit-system";
import { Container, delay, LandingButton } from "./primitives";

/**
 * Hero «Orbit Zoom + Orbit Morphing». En escritorio con movimiento la sección mide 400vh y su escenario queda
 * fijo (`sticky`) mientras el scroll lleva la transformación (`useHeroMorph`, geometría en `hero-morph.ts`):
 * la órbita crece, el texto se retira con parallax, la órbita desborda la pantalla, sus anillos se vuelven
 * la línea de «El camino» y los satélites (más uno que nace del núcleo) vuelan a sus nodos. Al final aparece
 * encima una copia del primer cuadro de «El camino» (`data-hero-clone`) y la órbita se funde con ella.
 *
 * Para que el relevo no tenga costura, la sección se monta sobre «El camino» (`-mb-[100vh]`, encima con `z-20`):
 * cuando `p` llega a 1, «El camino» real está exactamente debajo, en su primer cuadro, y el escenario del hero
 * se oculta. La sección no recibe clics (solo su escenario), así que debajo todo sigue funcionando.
 *
 * En celular y con «reducir movimiento» es el hero centrado de siempre: sin fijar y sin transformación.
 * El texto entra con CSS (`.landing-rise`) y la pantalla de carga (`intro-loader.tsx`) usa esta misma órbita.
 */
export function Hero() {
  const ref = useHeroMorph<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative text-white lg:motion-safe:pointer-events-none lg:motion-safe:z-20 lg:motion-safe:-mb-[100vh] lg:motion-safe:h-[400vh]"
    >
      <div
        data-hero-stage
        className="pointer-events-auto relative isolate min-h-[100svh] overflow-hidden bg-navy-950 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-[100svh]"
      >
        <div
          aria-hidden="true"
          data-hero-glow
          className="landing-glow absolute top-1/2 left-1/2 -z-10 size-[min(1000px,140vw)] -translate-x-1/2 -translate-y-1/2 [--glow-strength:30%]"
        />

        {/* Órbita al medio, detrás del texto: medio transparente para que el titular no se pierda. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
          <div data-hero-orbit className="hero-orbit w-[min(720px,118vw)] text-sky [&>*]:max-w-none">
            <OrbitSystem />
          </div>
        </div>

        <Container className="flex min-h-[100svh] flex-col items-center justify-center pt-28 pb-24 text-center">
          <div data-hero-text className="will-change-[translate,opacity]">
            <h1
              id="hero-title"
              className="landing-rise mx-auto max-w-[14ch] font-heading text-[clamp(44px,7.4vw,104px)] leading-[1] font-semibold tracking-[-.035em] text-balance [text-shadow:0_2px_24px_var(--navy-950)]"
            >
              Tu idea no debería morir en un cuaderno.
            </h1>
          </div>
          <div data-hero-sub className="flex flex-col items-center will-change-[translate,opacity]">
            <p
              className="landing-rise mt-7 max-w-[46ch] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-on-navy-muted [text-shadow:0_1px_12px_var(--navy-950)]"
              style={delay(120)}
            >
              El Centro de Innovación y Emprendimiento Universitario de la FCEE · UAGRM te acompaña de la primera idea
              a un negocio que camina solo. Gratis.
            </p>
            <div className="landing-rise mt-9 flex flex-wrap items-center justify-center gap-3" style={delay(200)}>
              <LandingButton href="/apply">{CTA.apply}</LandingButton>
              <LandingButton href="#camino" variant="ghost" className="px-5">
                {CTA.howItWorks}
              </LandingButton>
            </div>
            <p className="landing-rise mt-10 text-sm text-on-navy-faint" style={delay(280)}>
              ¿Ya estás en el programa?{" "}
              {APP_DOWNLOAD_URL ? (
                <a href={APP_DOWNLOAD_URL} className="font-semibold text-white underline-offset-4 hover:underline">
                  Descarga la app del emprendedor
                </a>
              ) : (
                <span className="font-semibold text-white">Entra desde la app del emprendedor en tu celular.</span>
              )}
            </p>
          </div>
        </Container>

        {/* Relevo: copia del primer cuadro de «El camino» (la pone `useHeroMorph`). Decorativa e inerte. */}
        <div data-hero-clone aria-hidden="true" inert className="pointer-events-none absolute inset-0 opacity-0" />
      </div>
    </section>
  );
}
