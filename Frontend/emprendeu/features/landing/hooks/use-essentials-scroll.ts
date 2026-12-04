"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

import { useMotionStore } from "../stores/motion-store";

/** Unidades de la línea de tiempo: una por escena y el cierre. */
const FINAL_AT = 5;
const END_AT = 7;
/** Scroll (en altos de pantalla) por unidad de la línea de tiempo: la sección no se alarga de más. */
const VH_PER_UNIT = 0.65;

/**
 * «Lo que necesitas saber» con GSAP + ScrollTrigger: una sola línea de tiempo (`scrub`) con el escenario fijado
 * (`pin`), reversible. Cada escena revela su texto gigante con una máscara vertical (el anterior sube y se apaga),
 * la órbita gira y crece con el scroll, la línea coral de abajo avanza por escena y, al final, el núcleo de la
 * órbita crece en navy hasta cubrir la pantalla (`clip-path: circle()`), aparece «TÚ.» dentro de un círculo de borde
 * coral y, al final, la línea coral baja desde él hacia «Cómo postular».
 *
 * Solo con movimiento: con «reducir movimiento» o «Pausar animaciones» la sección queda en su distribución
 * estática (sin `data-mode`), con toda la información a la vista. Piezas (`data-*`): `ess-stage`,
 * `ess-scene`, `ess-big`, `ess-copy`, `ess-orbit`, `ess-core`, `ess-fill`, `ess-dot`, `ess-progress`,
 * `ess-final`, `ess-ring`, `ess-final-big`, `ess-final-copy` y `ess-stem`.
 */
export function useEssentialsScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const paused = useMotionStore((s) => s.paused);

  useEffect(() => {
    const section = ref.current;
    if (!section || paused) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      section.dataset.mode = "scroll";
      const q = gsap.utils.selector(section);
      const stage = q("[data-ess-stage]")[0] as HTMLElement;
      const bigs = q("[data-ess-big]");
      const copies = q("[data-ess-copy]");
      const dots = q("[data-ess-dot]") as HTMLElement[];
      const core = section.querySelector<SVGCircleElement>("[data-ess-core]");
      const coreRadius = () => (core ? core.getBoundingClientRect().width / 2 : 0);

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${END_AT * VH_PER_UNIT * window.innerHeight}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: () => {
            // Los puntos de la línea coral se encienden al llegar a su escena.
            const t = tl.time();
            dots.forEach((dot, k) => {
              const lit = String(t >= k - 0.05);
              if (dot.dataset.lit !== lit) dot.dataset.lit = lit;
            });
          },
        },
      });

      // Escenas: entra la siguiente con máscara (sube desde abajo de su caja) y sale la anterior hacia arriba.
      bigs.forEach((big, i) => {
        const copy = copies[i];
        if (i > 0) {
          tl.fromTo(big, { yPercent: 110 }, { yPercent: 0, duration: 0.6 }, i);
          tl.fromTo(copy, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.5 }, i + 0.15);
        }
        const out = i + 1 - 0.4;
        tl.to(big, { yPercent: -45, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, out);
        tl.to(copy, { autoAlpha: 0, y: -20, duration: 0.35, ease: "power2.in" }, out);
      });

      // Órbita y línea de avance, de punta a punta de las escenas.
      tl.fromTo(q("[data-ess-orbit]"), { rotate: 0, scale: 1 }, { rotate: 140, scale: 1.18, ease: "none", duration: FINAL_AT }, 0);
      tl.fromTo(q("[data-ess-fill]"), { scaleX: 0 }, { scaleX: 1, ease: "none", duration: FINAL_AT - 1 }, 0);
      tl.to(q("[data-ess-progress]"), { autoAlpha: 0, duration: 0.3, ease: "none" }, FINAL_AT);

      // Cierre: el núcleo se vuelve un círculo navy que cubre todo y aparece «TÚ.».
      tl.set(q("[data-ess-final]"), { autoAlpha: 1 }, FINAL_AT);
      tl.fromTo(
        q("[data-ess-final]"),
        { clipPath: () => `circle(${coreRadius()}px at 50% 50%)` },
        { clipPath: "circle(80% at 50% 50%)", duration: 1.1, ease: "power2.inOut" },
        FINAL_AT,
      );
      tl.fromTo(q("[data-ess-ring]"), { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 0.6 }, FINAL_AT + 0.55);
      tl.fromTo(q("[data-ess-final-big]"), { yPercent: 145 }, { yPercent: 0, duration: 0.6 }, FINAL_AT + 0.8);
      tl.fromTo(q("[data-ess-final-copy]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5 }, FINAL_AT + 1.05);
      // Al final, la línea coral baja desde el círculo hasta el borde: sigue en «Cómo postular».
      tl.fromTo(q("[data-ess-stem]"), { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 0.45 }, END_AT - 0.45);

      // Otras secciones cambian de alto después de montar (medidas, fuentes): se recalcula cuando cambia la página.
      const main = section.closest("main") ?? document.body;
      let lastHeight = main.scrollHeight;
      let timer = 0;
      const ro = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (Math.abs(main.scrollHeight - lastHeight) < 2) return;
          lastHeight = main.scrollHeight;
          ScrollTrigger.refresh();
          lastHeight = main.scrollHeight;
        }, 200);
      });
      ro.observe(main);

      return () => {
        ro.disconnect();
        window.clearTimeout(timer);
        delete section.dataset.mode;
        dots.forEach((dot) => delete dot.dataset.lit);
      };
    });

    return () => mm.revert();
  }, [paused]);

  return ref;
}
