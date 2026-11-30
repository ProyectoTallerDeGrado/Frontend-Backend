"use client";

import { useEffect, useRef, useState } from "react";

import type { MascotHandle } from "@/components/mascot";

import { MASCOT, type MascotState } from "../content";
import { motionPaused } from "../stores/motion-store";
import { LandingButton } from "./primitives";

/** Página `/mascota`: la bombilla en 3D con sus poses animadas y cámara orbital. */
export function MascotStudio() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<MascotHandle | null>(null);
  const [estado, setEstado] = useState<MascotState>("bienvenida");
  const [error, setError] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    let cancelled = false;
    import("@/components/mascot/mascot-refined-scene").then(({ mountMascot }) => {
      if (!cancelled) {
        handleRef.current = mountMascot(canvas, host, {
          animated: true,
          controls: true,
          initial: "bienvenida",
          isPaused: motionPaused,
        });
      }
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; handleRef.current?.dispose(); handleRef.current = null; };
  }, []);

  const choose = (id: MascotState) => {
    setEstado(id);
    handleRef.current?.setEstado(id);
  };
  const active = MASCOT.studioStates.find((s) => s.id === estado);

  return (
    <main className="min-h-dvh bg-black px-4 py-8 text-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6">
        <header className="text-center">
          <h1 className="text-[clamp(28px,4vw,44px)] font-bold leading-tight">{MASCOT.studioTitle}</h1>
          <p className="mt-2 text-white/60">{MASCOT.studioLead}</p>
        </header>
        <div ref={hostRef} data-mascot-frame className="relative aspect-[491/586] w-full max-w-[600px] touch-none">
          <canvas ref={canvasRef} role="img" aria-label={MASCOT.canvasLabel} className="block size-full" />
          {error && <p role="alert" className="absolute inset-0 grid place-content-center p-6 text-center">No se pudo iniciar la vista 3D. Recarga con WebGL habilitado.</p>}
        </div>
        <div role="group" aria-label={MASCOT.statesLabel} className="flex flex-wrap justify-center gap-3">
          {MASCOT.studioStates.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={estado === id}
              onClick={() => choose(id)}
              className="min-h-11 rounded-xl bg-white/10 px-5 text-sm font-semibold outline-none hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-white/40 aria-pressed:bg-accent-bright aria-pressed:text-on-accent"
            >
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="min-h-6 text-center text-sm text-white/70">{active?.hint}</p>
        <LandingButton href="/" variant="ghost" size="sm">{MASCOT.studioBack}</LandingButton>
      </div>
    </main>
  );
}
