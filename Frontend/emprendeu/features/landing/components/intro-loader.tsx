"use client";

import { useEffect, useRef, useState } from "react";

import { LOADER } from "../content";
import { useIntroStore } from "../stores/intro-store";

/**
 * Tiempos (ms, desde que empezó la navegación). La salida arranca al cargar la página, nunca antes de
 * `MIN_MS` ni después de `LATEST_EXIT_MS`, y dura `EXIT_MS`: la portada queda entera antes de 2 s.
 */
const MIN_MS = 600;
const EXIT_MS = 1100;
const LATEST_EXIT_MS = 2000 - EXIT_MS;
/** Mínimo de giro visible tras montar, si la hidratación llegó tarde (sobre todo en desarrollo). */
const SETTLE_MS = 300;
/** Una vuelta de la órbita mientras carga. */
const SPIN_MS = 1400;

/** Sin JavaScript nadie quita el estado de carga: se deshace todo lo que el CSS cambió en el hero. */
const NOSCRIPT_CSS = [
  "html{overflow:auto!important}",
  ".landing-rise{animation-play-state:running!important}",
  ".landing>*{opacity:1!important}",
  "[data-hero-orbit]>*{position:relative!important;top:auto!important;left:auto!important;width:100%!important;margin:0 auto!important;translate:none!important;scale:none!important}",
  ".hero-orbit{opacity:.55!important}",
  ".intro-loader{display:none!important}",
].join("");

/**
 * Corre mientras se lee el HTML, antes de que el navegador restaure el scroll: al recargar a mitad de la página
 * no se salta hasta allá, se vuelve arriba para que se vea la pantalla de carga y la órbita llegue a su sitio.
 * Con «reducir movimiento» no hay pantalla de carga y el navegador restaura el scroll como siempre.
 */
const TOP_SCRIPT =
  'try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){history.scrollRestoration="manual";scrollTo({top:0,behavior:"instant"})}}catch(e){}';

/** Vuelve arriba del todo, sin animación (el CSS de la página tiene `scroll-behavior: smooth`). */
const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });

/**
 * Pantalla de carga de la portada (al estilo de neuemontreal.com). No es una capa encima del hero: es el
 * propio hero con todo oculto menos su órbita, que el CSS (`globals.css`) fija al centro, reducida y con los
 * satélites y el núcleo como círculos. Aquí solo se la hace girar y, al salir, se la devuelve a su sitio con
 * FLIP: se mide dónde está (centro, reducida), se suelta a su lugar y se anima desde la diferencia. El giro
 * frena hasta quedar derecho justo al llegar, mientras los círculos se abren en etiquetas y aparece el resto.
 * Una sola órbita de principio a fin: sin relevo ni fundido, por eso la transición es continua.
 *
 * Cada carga (también al recargar a mitad de la página) empieza arriba: `TOP_SCRIPT` desactiva la restauración
 * del scroll y, si la URL traía un ancla, se va a ella al terminar.
 *
 * Este componente es el texto de abajo y el interruptor de estado (`data-leaving`). Con «reducir
 * movimiento» no hay pantalla de carga; sin JavaScript, `NOSCRIPT_CSS` la deshace.
 */
export function IntroLoader() {
  const [gone, setGone] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const finish = useIntroStore.getState().finish;
    // Con «reducir movimiento» el CSS no aplica el estado de carga y el texto está oculto: no hay nada que hacer.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    // Por si el navegador alcanzó a mover el scroll (o la URL trae un ancla): la carga siempre empieza arriba.
    // El ancla no se pierde: al terminar se va a esa sección.
    const hash = window.location.hash;
    toTop();
    const orbit = document.querySelector<HTMLElement>("[data-hero-orbit] > *");
    const spin = orbit?.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: SPIN_MS, iterations: Infinity });

    let done = false;
    let startTimer = 0;
    let exitTimer = 0;

    const leave = () => {
      if (done) return;
      done = true;
      window.clearTimeout(capTimer);
      window.removeEventListener("load", onLoad);
      const loader = ref.current;

      // La órbita aterriza en el hero, arriba: el destino del FLIP se mide con el scroll en 0.
      toTop();
      if (orbit && loader) {
        // First: la órbita al centro, reducida (el giro no mueve su centro).
        const first = orbit.getBoundingClientRect();
        const firstWidth = orbit.offsetWidth * (Number.parseFloat(getComputedStyle(orbit).scale) || 1);
        const angle = (((Number(spin?.currentTime) || 0) % SPIN_MS) / SPIN_MS) * 360;
        // Al menos tres cuartos de vuelta más, hasta quedar derecha (múltiplo de 360°).
        const end = Math.ceil((angle + 270) / 360) * 360;
        spin?.cancel();

        // Last: se suelta a su lugar en el hero. El atributo se pone a mano (sin volver a renderizar React)
        // para que el primer cuadro de la salida no espere a nadie.
        loader.setAttribute("data-leaving", "");
        const last = orbit.getBoundingClientRect();

        // Invert + Play.
        const dx = first.left + first.width / 2 - (last.left + last.width / 2);
        const dy = first.top + first.height / 2 - (last.top + last.height / 2);
        orbit.animate(
          [
            { translate: `${dx}px ${dy}px`, scale: String(firstWidth / last.width) },
            { translate: "0px 0px", scale: "1" },
          ],
          { duration: EXIT_MS, easing: "cubic-bezier(0.65, 0, 0.2, 1)" },
        );
        // Frena y queda derecha justo al llegar.
        orbit.animate([{ rotate: `${angle}deg` }, { rotate: `${end}deg` }], {
          duration: EXIT_MS,
          easing: "cubic-bezier(0.2, 0.6, 0.25, 1)",
        });
      }

      exitTimer = window.setTimeout(() => {
        setGone(true);
        finish();
        const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
        target?.scrollIntoView({ behavior: "instant", block: "start" });
      }, EXIT_MS);
    };
    // La salida se lanza en un momento libre del hilo principal y al inicio de un cuadro, para que no tropiece
    // con la hidratación ni con los efectos del resto de la página.
    const whenIdle = () => {
      const go = () => requestAnimationFrame(leave);
      if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 200 });
      else go();
    };
    const onLoad = () => {
      startTimer = window.setTimeout(whenIdle, Math.max(0, MIN_MS - performance.now()));
    };
    // Tope: aunque falte cargar algo, sale a tiempo (pero deja girar un instante si la hidratación llegó tarde).
    const capTimer = window.setTimeout(whenIdle, Math.max(SETTLE_MS, LATEST_EXIT_MS - performance.now()));

    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    return () => {
      window.clearTimeout(capTimer);
      window.clearTimeout(startTimer);
      window.clearTimeout(exitTimer);
      window.removeEventListener("load", onLoad);
      spin?.cancel();
    };
  }, []);

  if (gone) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: TOP_SCRIPT }} />
      <noscript>
        <style>{NOSCRIPT_CSS}</style>
      </noscript>
      <p
      ref={ref}
      role="status"
      aria-live="polite"
      aria-label={LOADER.label}
      className="intro-loader pointer-events-none fixed inset-x-0 top-[calc(50%+min(150px,22vw))] z-40 text-center text-xs font-semibold tracking-[.2em] text-on-navy-faint uppercase motion-reduce:hidden"
    >
      {LOADER.text}
      </p>
    </>
  );
}
