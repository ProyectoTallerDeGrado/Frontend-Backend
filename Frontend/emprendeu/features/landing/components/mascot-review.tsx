"use client";

import { useEffect, useRef, useState } from "react";

import type { MascotHandle } from "@/components/mascot";

import { MASCOT } from "../content";
import { LandingButton } from "./primitives";

/** Comparación estática: encuadre idéntico y referencia superpuesta al 50 %. */
export function MascotReview() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<MascotHandle | null>(null);
  const [overlay, setOverlay] = useState(true);
  const [compare, setCompare] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    let cancelled = false;
    import("@/components/mascot/mascot-refined-scene").then(({ mountMascot }) => {
      if (!cancelled) handleRef.current = mountMascot(canvas, host);
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; handleRef.current?.dispose(); handleRef.current = null; };
  }, []);

  return (
    <section id="mascota" aria-label={MASCOT.sectionLabel} className="relative scroll-mt-24 bg-black px-4 py-10 text-white">
      <div className="mx-auto mb-5 flex max-w-5xl flex-wrap items-center justify-center gap-3">
        <button type="button" aria-pressed={overlay} onClick={() => setOverlay(!overlay)} className="min-h-11 rounded-xl bg-white/10 px-4 text-sm font-semibold outline-none hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-white/40">
          {overlay ? "Ocultar referencia" : "Superponer referencia · 50 %"}
        </button>
        <button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)} className="min-h-11 rounded-xl bg-white/10 px-4 text-sm font-semibold outline-none hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-white/40">
          {compare ? "Solo modelo" : "Comparar lado a lado"}
        </button>
        <span className="text-sm text-white/60">Pose fija · animaciones pausadas · FOV 23°</span>
        <LandingButton href="/mascota" variant="accent" size="sm">{MASCOT.studioLink}</LandingButton>
      </div>
      <div className="mx-auto flex max-w-5xl flex-wrap items-start justify-center gap-4">
        {compare && <figure className="min-w-0 flex-1 basis-72"><figcaption className="mb-2 text-center text-sm text-white/60">Referencia</figcaption>
          {/* eslint-disable-next-line @next/next/no-img-element -- Imagen de comparación sin recorte ni optimización. */}
          <img src="/brand/referencia-foco.jpg" alt="Referencia original de la mascota bombilla" width={491} height={586} className="block h-auto w-full" />
        </figure>}
        <figure className="min-w-0 max-w-[600px] flex-1 basis-72">
          <figcaption className="mb-2 text-center text-sm text-white/60">Modelo 3D {overlay && "· referencia al 50 %"}</figcaption>
          <div ref={hostRef} data-mascot-frame className="relative aspect-[491/586] w-full">
            <canvas ref={canvasRef} role="img" aria-label={MASCOT.canvasLabel} className="block size-full" />
            {/* eslint-disable-next-line @next/next/no-img-element -- La superposición debe tener exactamente los píxeles y encuadre originales. */}
            <img src="/brand/referencia-foco.jpg" alt="" aria-hidden="true" width={491} height={586} hidden={!overlay} className="pointer-events-none absolute inset-0 size-full opacity-50" />
            {error && <p role="alert" className="absolute inset-0 grid place-content-center p-6">No se pudo iniciar la vista 3D. Recarga con WebGL habilitado.</p>}
          </div>
        </figure>
      </div>
    </section>
  );
}
