import { APP_DOWNLOAD_URL, CTA } from "../content";
import { OrbitSystem } from "./orbit-system";
import { Container, delay, LandingButton } from "./primitives";

/**
 * Hero. Todo es marcado estático: el titular, el texto y los botones entran con CSS (`.landing-rise`,
 * un solo momento al cargar) y la órbita gira muy despacio con CSS (se detiene con «Pausar animaciones»).
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy-950 text-white">
      <div aria-hidden="true" className="landing-glow absolute top-[8%] right-[-18%] -z-10 size-[min(900px,120vw)] [--glow-strength:30%]" />
      <Container className="grid min-h-[100svh] items-center gap-10 pt-28 pb-24 lg:grid-cols-[1.1fr_1fr] lg:gap-4 lg:pt-24 lg:pb-20">
        <div>
          <h1
            id="hero-title"
            className="landing-rise max-w-[15ch] font-heading text-[clamp(40px,5.6vw,76px)] leading-[1.04] font-semibold tracking-[-.03em] text-balance"
          >
            Tu idea no debería morir en un cuaderno.
          </h1>
          <p className="landing-rise mt-7 max-w-[40ch] text-[clamp(17px,1.5vw,19px)] leading-relaxed text-on-navy-muted" style={delay(120)}>
            El Centro de Innovación y Emprendimiento Universitario de la FCEE · UAGRM te acompaña de la primera idea a
            un negocio que camina solo. Gratis.
          </p>
          <div className="landing-rise mt-9 flex flex-wrap items-center gap-3" style={delay(200)}>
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
        {/* Margen lateral en pantallas chicas: las etiquetas del anillo exterior no se cortan en el borde. */}
        <div className="relative px-7 text-sky sm:px-0">
          <OrbitSystem />
        </div>
      </Container>
    </section>
  );
}
