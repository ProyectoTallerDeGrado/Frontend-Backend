"use client";

import { ArrowUpRight, Coffee, Cpu, Leaf, Scissors, type LucideIcon } from "lucide-react";
import { useEffect, useState, type PointerEvent } from "react";

import type { ShowcaseProject } from "@/features/ecosystem";
import { initialsOf, SECTOR_BY_KEY, type EcosystemSectorKey } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

import { FEATURED } from "../content";
import { delay } from "./primitives";

const SECTOR_ICONS: Record<EcosystemSectorKey, LucideIcon> = {
  tecnologica: Cpu,
  gastronomica: Coffee,
  textil_artesanal: Scissors,
  verde_sostenible: Leaf,
};

/** Inclinación de reposo de cada tarjeta (alterna, como fotos sueltas sobre una mesa). */
const REST_TILT = [-7, 6, -4, 8, -6, 5];

/**
 * Marca tipográfica del proyecto mientras no tenga logotipo propio: seis estilos que se alternan para que la
 * cuadrícula se lea como un muro de marcas distintas, todos con la paleta de la landing.
 */
function Wordmark({ project, variant }: { project: ShowcaseProject; variant: number }) {
  const Icon = SECTOR_ICONS[project.sector];
  switch (variant % 6) {
    case 0:
      return (
        <span className="flex items-center gap-2 sm:gap-3">
          <Icon aria-hidden="true" className="size-6 shrink-0 text-accent-bright sm:size-8" strokeWidth={1.75} />
          <span className="font-heading text-[clamp(14px,1.9vw,24px)] font-bold tracking-tight uppercase">{project.nombre}</span>
        </span>
      );
    case 1:
      return (
        <span className="font-heading text-[clamp(18px,2.4vw,32px)] font-semibold tracking-tight text-sky lowercase italic">
          {project.nombre}
        </span>
      );
    case 2:
      return (
        <span className="flex flex-col items-center">
          <span className="bg-white px-3 py-1 font-heading text-[clamp(13px,1.8vw,22px)] font-black tracking-tight text-navy-950 uppercase">
            {project.nombre}
          </span>
          {project.subsector && (
            <span className="mt-2 text-[10px] font-semibold tracking-[.2em] text-on-navy-faint uppercase">{project.subsector}</span>
          )}
        </span>
      );
    case 3:
      return (
        <span className="flex flex-col items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full border-2 border-sky/60">
            <Icon aria-hidden="true" className="size-5 text-sky" strokeWidth={1.75} />
          </span>
          <span className="text-sm font-semibold tracking-[.28em] uppercase">{project.nombre}</span>
        </span>
      );
    case 4:
      return (
        <span className="max-w-[10ch] font-heading text-[clamp(18px,2.4vw,32px)] leading-[.95] font-bold tracking-[-.03em] text-balance text-accent-bright">
          {project.nombre}
        </span>
      );
    default:
      return (
        <span className="font-heading text-[clamp(15px,2.2vw,30px)] font-black tracking-tight text-transparent uppercase [-webkit-text-stroke:1.5px_var(--sky)]">
          {project.nombre}
        </span>
      );
  }
}

/** Tarjeta que salta sobre la celda: solo la foto (o el monograma del sector), el nombre y la descripción. */
function VentureCard({ project, id }: { project: ShowcaseProject; id: string }) {
  const sector = SECTOR_BY_KEY[project.sector];
  return (
    <div
      id={id}
      className="w-[min(16rem,94%)] overflow-hidden rounded-2xl border-4 border-accent-bright bg-card text-left text-ink-2 shadow-overlay"
    >
      {project.imagen_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- Imágenes administrables desde el panel.
        <img src={project.imagen_url} alt="" className="aspect-[16/10] w-full object-cover" />
      ) : (
        <div className={cn("flex aspect-[16/7] items-center justify-center border-b font-heading text-4xl font-semibold", sector.frameClass)}>
          {initialsOf(project.nombre)}
        </div>
      )}
      <div className="p-4 sm:p-5">
        <p className="font-heading text-lg font-semibold text-navy-950">{project.nombre}</p>
        <p className="mt-1 text-sm leading-relaxed">{project.resumen}</p>
        {project.sitio_web_url && (
          <a
            href={project.sitio_web_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline"
          >
            {FEATURED.visit}
            <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

/** Qué líneas lleva cada celda: 2 columnas en celular, 3 en escritorio; nunca en el borde exterior. */
function lines(i: number, n: number) {
  const lastRowStart = (cols: number) => n - (n % cols || cols);
  return {
    right: cn(i % 2 === 0 && i < n - 1 ? "block" : "hidden", i % 3 !== 2 && i < n - 1 ? "lg:block" : "lg:hidden"),
    bottom: cn(i < lastRowStart(2) ? "block" : "hidden", i < lastRowStart(3) ? "lg:block" : "lg:hidden"),
  };
}

/**
 * Muro de marcas. Con el cursor encima de una celda, las demás se atenúan y salta su tarjeta inclinada, que se
 * mueve y gira un poco con el cursor (solo sin «reducir movimiento»). En pantallas táctiles, tocar abre y
 * cierra la tarjeta (una a la vez); con el teclado, el foco la abre y Escape la cierra.
 */
export function VenturesGrid({ projects }: { projects: ShowcaseProject[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const follow = (e: PointerEvent<HTMLLIElement>, rest: number) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    e.currentTarget.style.setProperty("--mx", `${x * 60}px`);
    e.currentTarget.style.setProperty("--my", `${y * 40}px`);
    e.currentTarget.style.setProperty("--tilt", `${rest + x * 10}deg`);
  };

  return (
    <ul className="ventures-grid mx-auto mt-12 grid max-w-[1000px] grid-cols-2 lg:grid-cols-3">
      {projects.map((project, i) => {
        const rest = REST_TILT[i % REST_TILT.length];
        const isOpen = open === project.proyecto_vitrina_id;
        const cardId = `venture-card-${project.proyecto_vitrina_id}`;
        const line = lines(i, projects.length);
        return (
          <li
            key={project.proyecto_vitrina_id}
            data-reveal
            data-open={isOpen ? "" : undefined}
            style={{ ...delay(i * 90), "--tilt": `${rest}deg` } as React.CSSProperties}
            onPointerDown={(e) => setTouch(e.pointerType !== "mouse")}
            onPointerMove={(e) => follow(e, rest)}
            onPointerLeave={(e) => {
              e.currentTarget.style.setProperty("--mx", "0px");
              e.currentTarget.style.setProperty("--my", "0px");
              e.currentTarget.style.setProperty("--tilt", `${rest}deg`);
            }}
            className="group relative flex min-h-36 items-center justify-center px-3 py-8 text-center hover:z-20 has-[:focus-visible]:z-20 data-[open]:z-20 sm:min-h-44"
          >
            <span aria-hidden="true" data-line="y" className={cn("absolute top-0 right-0 bottom-0 w-px bg-sky/35", line.right)} />
            <span aria-hidden="true" data-line="x" className={cn("absolute right-0 bottom-0 left-0 h-px bg-sky/35", line.bottom)} />

            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={cardId}
              onClick={() => touch && setOpen(isOpen ? null : project.proyecto_vitrina_id)}
              className="rounded-xl p-2 outline-none focus-visible:ring-3 focus-visible:ring-sky/60"
            >
              <span data-wordmark className="block transition-[opacity,scale] duration-300 group-hover:scale-95">
                <Wordmark project={project} variant={i} />
              </span>
            </button>

            {/* La tarjeta: oculta hasta hover, foco o toque; nunca tapa clics mientras está cerrada. Se mueve con `--mx`, `--my` y `--tilt`. */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className={cn(
                  "flex w-full justify-center opacity-0 transition-[opacity,scale,translate,rotate] duration-300 ease-out",
                  "scale-75",
                  "group-hover:pointer-events-auto group-hover:scale-100 group-hover:opacity-100",
                  "group-has-[:focus-visible]:pointer-events-auto group-has-[:focus-visible]:scale-100 group-has-[:focus-visible]:opacity-100",
                  "group-data-[open]:pointer-events-auto group-data-[open]:scale-100 group-data-[open]:opacity-100",
                )}
                style={{ translate: "var(--mx, 0px) var(--my, 0px)", rotate: "var(--tilt)" }}
              >
                <VentureCard project={project} id={cardId} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
