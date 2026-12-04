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
 * cuadrícula se lea como un muro de marcas distintas, todos con la paleta de la landing (sobre blanco).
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
        <span className="font-heading text-[clamp(18px,2.4vw,32px)] font-semibold tracking-tight text-primary lowercase italic">
          {project.nombre}
        </span>
      );
    case 2:
      return (
        <span className="flex flex-col items-center">
          <span className="bg-navy-950 px-3 py-1 font-heading text-[clamp(13px,1.8vw,22px)] font-black tracking-tight text-white uppercase">
            {project.nombre}
          </span>
          {project.subsector && (
            <span className="mt-2 text-[10px] font-semibold tracking-[.2em] text-muted-foreground uppercase">{project.subsector}</span>
          )}
        </span>
      );
    case 3:
      return (
        <span className="flex flex-col items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full border-2 border-primary/50">
            <Icon aria-hidden="true" className="size-5 text-primary" strokeWidth={1.75} />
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
        <span className="font-heading text-[clamp(15px,2.2vw,30px)] font-black tracking-tight text-transparent uppercase [-webkit-text-stroke:1.5px_var(--primary)]">
          {project.nombre}
        </span>
      );
  }
}

/**
 * Tarjeta que salta sobre la celda: solo la foto a sangre y un botón redondo con flecha en la esquina. La
 * flecha muestra (y vuelve a ocultar) el resto: la foto se oscurece y aparecen el sector, el nombre, el rubro y
 * la descripción. Al salir de la tarjeta vuelve a quedar solo la foto.
 */
function VentureCard({ project, id }: { project: ShowcaseProject; id: string }) {
  const [details, setDetails] = useState(false);
  const sector = SECTOR_BY_KEY[project.sector];
  const shown = "opacity-0 transition-opacity duration-500 group-data-[details]/card:opacity-100";
  return (
    <div
      id={id}
      data-details={details ? "" : undefined}
      onPointerLeave={() => setDetails(false)}
      className="group/card relative aspect-[4/5] w-[min(17rem,94%)] overflow-hidden rounded-2xl bg-navy-950 text-left text-white shadow-overlay"
    >
      {project.imagen_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- Imágenes administrables desde el panel.
        <img
          src={project.imagen_url}
          alt=""
          className={cn(
            "absolute inset-0 size-full object-cover transition-[filter,scale] duration-500 ease-out",
            "group-data-[details]/card:scale-105 group-data-[details]/card:brightness-[.35]",
          )}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-primary to-navy-950 font-heading text-6xl font-bold text-white/25"
        >
          {initialsOf(project.nombre)}
        </div>
      )}
      {/* Degradado para que el texto se lea sobre cualquier foto. */}
      <div aria-hidden="true" className={cn("absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/10 to-navy-950/40", shown)} />

      <p className={cn("absolute top-5 left-5 text-xs font-semibold tracking-wide", shown)}>{sector.label}</p>
      <button
        type="button"
        aria-label={details ? FEATURED.hideDetails : FEATURED.showDetails}
        aria-pressed={details}
        onClick={() => setDetails((v) => !v)}
        className="absolute top-3.5 right-3.5 flex size-11 items-center justify-center rounded-full bg-accent-bright text-white shadow-cta outline-none transition-[rotate,scale] duration-300 hover:scale-105 focus-visible:ring-3 focus-visible:ring-white/70 group-data-[details]/card:rotate-45"
      >
        <ArrowUpRight aria-hidden="true" className="size-5" />
      </button>

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 translate-y-3 p-5 opacity-0 transition-[opacity,translate] duration-500 ease-out",
          "group-data-[details]/card:translate-y-0 group-data-[details]/card:opacity-100",
        )}
      >
        <p className="font-heading text-[26px] leading-tight font-bold tracking-[-.02em]">{project.nombre}</p>
        {project.subsector && <p className="mt-1 text-sm font-medium text-white/85">{project.subsector}</p>}
        {/* La descripción sube abriendo su fila (0fr → 1fr). */}
        <div
          className={cn(
            "grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-data-[details]/card:grid-rows-[1fr]",
          )}
        >
          <div className="overflow-hidden">
            <p
              className={cn(
                "pt-3 text-sm leading-relaxed text-white/90 opacity-0 transition-opacity delay-150 duration-500 group-data-[details]/card:opacity-100",
              )}
            >
              {project.resumen}
            </p>
            {project.sitio_web_url && (
              <a
                href={project.sitio_web_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-0.5 text-xs font-semibold text-sky hover:underline"
              >
                {FEATURED.visit}
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            )}
          </div>
        </div>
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
            <span aria-hidden="true" data-line="y" className={cn("absolute top-0 right-0 bottom-0 w-px bg-navy-950/15", line.right)} />
            <span aria-hidden="true" data-line="x" className={cn("absolute right-0 bottom-0 left-0 h-px bg-navy-950/15", line.bottom)} />

            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={cardId}
              onClick={() => touch && setOpen(isOpen ? null : project.proyecto_vitrina_id)}
              className="rounded-xl p-2 outline-none focus-visible:ring-3 focus-visible:ring-primary/50"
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
