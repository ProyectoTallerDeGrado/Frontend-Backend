"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import type { MascotHandle } from "./mascot-refined-scene";
import { getMascotMood, type MascotState } from "./moods";

type Props = {
  estado: MascotState;
  label?: string;
  className?: string;
};

/**
 * Versión compacta y transparente del modelo 3D de Foki (un único contexto WebGL).
 * Si WebGL falla o todavía está cargando, muestra la ilustración 2D equivalente como respaldo.
 */
export function MascotAvatar({ estado, label, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<MascotHandle | null>(null);
  const estadoRef = useRef<MascotState>(estado);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    estadoRef.current = estado;
    handleRef.current?.setEstado(estado);
  }, [estado]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    let cancelled = false;
    import("./mascot-refined-scene")
      .then(({ mountMascot }) => {
        if (cancelled) return;
        handleRef.current = mountMascot(canvas, host, {
          animated: true,
          controls: false,
          initial: estadoRef.current,
          transparent: true,
          compact: true,
        });
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFallback(true);
      });
    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, []);

  const mood = getMascotMood(estado);

  return (
    <div ref={hostRef} data-mascot-avatar={estado} className={cn("relative select-none", className)}>
      {!fallback && (
        <canvas
          ref={canvasRef}
          aria-hidden={label ? undefined : true}
          aria-label={label}
          role={label ? "img" : undefined}
          className={cn("block size-full transition-opacity duration-200", ready ? "opacity-100" : "opacity-0")}
        />
      )}
      {(!ready || fallback) && (
        // eslint-disable-next-line @next/next/no-img-element -- Avatar 2D estático de respaldo sin recorte.
        <img
          src={mood.image}
          alt={label ?? ""}
          aria-hidden={label ? undefined : true}
          width={96}
          height={96}
          className="pointer-events-none absolute inset-0 m-auto size-[84%] rounded-full object-contain"
        />
      )}
    </div>
  );
}
