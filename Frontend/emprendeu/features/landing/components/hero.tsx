import { APP_DOWNLOAD_URL, CTA } from "../content";
import { OrbitSystem } from "./orbit-system";
import { Container, delay, LandingButton } from "./primitives";

/**
 * Hero centrado: la órbita va al medio, detrás y medio transparente, y encima el titular grande, el texto y los
 * botones. Todo es marcado estático: el texto entra con CSS (`.landing-rise`) y la órbita gira muy despacio con
 * CSS (se detiene con «Pausar animaciones»). La pantalla de carga (`intro-loader.tsx`) usa esta misma órbita.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy-950 text-white">
      <div
        aria-hidden="true"
        className="landing-glow absolute top-1/2 left-1/2 -z-10 size-[min(1000px,140vw)] -translate-x-1/2 -translate-y-1/2 [--glow-strength:30%]"
      />

      {/* Órbita al medio, detrás del texto: medio transparente para que el titular no se pierda. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
        <div data-hero-orbit className="hero-orbit w-[min(720px,118vw)] text-sky [&>*]:max-w-none">
          <OrbitSystem />
        </div>
      </div>

      <Container className="flex min-h-[100svh] flex-col items-center justify-center pt-28 pb-24 text-center">
        <h1
          id="hero-title"
          className="landing-rise max-w-[14ch] font-heading text-[clamp(44px,7.4vw,104px)] leading-[1] font-semibold tracking-[-.035em] text-balance [text-shadow:0_2px_24px_var(--navy-950)]"
        >
          Tu idea no debería morir en un cuaderno.
        </h1>
        <p
          className="landing-rise mt-7 max-w-[46ch] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-on-navy-muted [text-shadow:0_1px_12px_var(--navy-950)]"
          style={delay(120)}
        >
          El Centro de Innovación y Emprendimiento Universitario de la FCEE · UAGRM te acompaña de la primera idea a un
          negocio que camina solo. Gratis.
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
      </Container>
    </section>
  );
}
