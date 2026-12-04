import { registerFairAction, type PublicEcosystem } from "@/features/ecosystem";

import { FALLBACK_ECOSYSTEM } from "../content";
import { buildDemoActivities, DEMO_MENTORS, SHOW_DEMO_DATA } from "../demo-data";
import { AboutCieu } from "./about-cieu";
import { AlliesStrip } from "./allies-strip";
import { ApplyPath } from "./apply-path";
import { AppShowcase } from "./app-showcase";
import { ApplySteps } from "./apply-steps";
import { Essentials } from "./essentials";
import { Faq } from "./faq";
import { FeaturedVentures } from "./featured-ventures";
import { FloatingMascot } from "./floating-mascot";
import { Hero } from "./hero";
import { IntroLoader } from "./intro-loader";
import { JourneySection } from "./journey-section";
import { MentorsDirectory } from "./mentors-directory";
import { MotionToggle } from "./motion-toggle";
import { PublicCalendar } from "./public-calendar";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

function resolveEcosystem(live: PublicEcosystem | null): PublicEcosystem {
  if (!live) return FALLBACK_ECOSYSTEM;
  return {
    aliados: live.aliados.length > 0 ? live.aliados : FALLBACK_ECOSYSTEM.aliados,
    proyectos: live.proyectos.length > 0 ? live.proyectos : FALLBACK_ECOSYSTEM.proyectos,
    mentores: live.mentores.length > 0 ? live.mentores : FALLBACK_ECOSYSTEM.mentores,
    actividades: live.actividades.length > 0 ? live.actividades : FALLBACK_ECOSYSTEM.actividades,
  };
}

/**
 * Landing pública del CIE-U en tres bloques claros:
 * 1) El programa: Hero (la órbita se transforma en el camino con el scroll) → El camino (seis fases) →
 *    Emprendedores destacados (la línea del camino sigue y se abre en un círculo) → Aliados (franja) → La app
 * 2) El ecosistema: Docentes y jurados → Agenda pública y ferias
 * 3) Empieza hoy: Lo esencial (cierra en «TÚ.») → Cómo postular y  Preguntas sobre navy, con la línea coral que
 *    sale del «TÚ.» (`ApplyPath`) → Quiénes somos (CIE-U, ubicación y redes)
 */
export function LandingView({
  signedIn,
  ecosystem = null,
}: {
  signedIn: boolean;
  ecosystem?: PublicEcosystem | null;
}) {
  const resolved = resolveEcosystem(ecosystem);
  const data = SHOW_DEMO_DATA
    ? { ...resolved, mentores: DEMO_MENTORS, actividades: buildDemoActivities(new Date()) }
    : resolved;

  return (
    <div className="landing flex min-h-screen flex-col bg-background">
      {/* Sin JavaScript no hay animaciones: el contenido debe verse igual. */}
      <noscript>
        <style>{`[data-anim="pending"] [data-reveal]{opacity:1 !important}`}</style>
      </noscript>
      <IntroLoader />
      <a
        href="#contenido"
        className="sr-only rounded-xl bg-white px-4 py-3 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]"
      >
        Saltar al contenido
      </a>
      <SiteHeader signedIn={signedIn} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <JourneySection />
        <FeaturedVentures projects={data.proyectos} />
        <AlliesStrip allies={data.aliados} />
        <AppShowcase />
        <MentorsDirectory mentors={data.mentores} />
        <PublicCalendar activities={data.actividades} onRegisterFair={registerFairAction} />
        <Essentials />
        <ApplyPath>
          <ApplySteps />
          <Faq />
        </ApplyPath>
        <AboutCieu />
      </main>
      <SiteFooter signedIn={signedIn} />
      <MotionToggle />
      <FloatingMascot />
    </div>
  );
}
