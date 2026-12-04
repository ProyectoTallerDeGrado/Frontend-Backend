"use client";

import { useSyncExternalStore, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import type { MentorRole, PublicMentor } from "@/features/ecosystem";
import { initialsOf, MENTOR_ROLE_LABELS } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

import { useMentorMarquee } from "../hooks/use-mentor-marquee";
import { useMotionStore } from "../stores/motion-store";
import { Container, SectionHeading } from "./primitives";

const GROUP_TITLES = { docente: "Docentes", jurado: "Jurados" } as const;
/** Ancho aproximado de un retrato en reposo más el espacio (px): con él se decide cuántas copias hacen falta. */
const SLOT = 236;

/** «Reducir movimiento» del sistema, leído sin romper la hidratación. */
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);

/**
 * «Docentes y jurados»: dos cintas de fotos que giran solas en sentidos opuestos, una por rol. Al pasar el
 * cursor (o el foco, o tocar) sobre una foto la cinta se detiene, esa foto crece —y sus vecinas un poco menos,
 * como una lupa— y muestra los datos de la persona. Con «Pausar animaciones» o «reducir movimiento» las cintas
 * quedan quietas y se recorren con el scroll horizontal.
 */
export function MentorsDirectory({ mentors }: { mentors: PublicMentor[] }) {
  const groups = (["docente", "jurado"] as const)
    .map((rol) => ({ rol, people: mentors.filter((m) => m.rol === rol) }))
    .filter((g) => g.people.length > 0);

  return (
    <section
      id="mentores"
      aria-labelledby="mentores-title"
      className="scroll-mt-20 overflow-x-clip border-y border-border bg-card py-24 sm:py-28"
    >
      <Container>
        <SectionHeading id="mentores-title" size="md" className="max-w-[20ch]">
          Detrás de la app, docentes y jurados especialistas.
        </SectionHeading>
      </Container>

      <div className="mt-10 space-y-8 sm:mt-14 sm:space-y-10">
        {groups.map((g, i) => (
          <MentorRow key={g.rol} rol={g.rol} people={g.people} direction={i % 2 === 0 ? -1 : 1} />
        ))}
      </div>
    </section>
  );
}

function MentorRow({ rol, people, direction }: { rol: MentorRole; people: PublicMentor[]; direction: 1 | -1 }) {
  const paused = useMotionStore((s) => s.paused);
  const reduced = useReducedMotion();
  const moving = !paused && !reduced;
  // Copias suficientes para cubrir pantallas anchas aunque haya pocas personas.
  const copies = moving ? Math.max(3, Math.ceil(3400 / (people.length * SLOT))) : 1;
  const [hover, setHover] = useState<number | null>(null);
  const track = useMentorMarquee({ direction, moving, hover, perCopy: people.length });
  const titleId = `mentores-${rol}`;

  return (
    <div role="group" aria-labelledby={titleId}>
      <Container>
        <p className="flex items-baseline gap-3">
          <span id={titleId} className="font-heading text-2xl font-bold tracking-[-.02em] text-navy-950">
            {GROUP_TITLES[rol]}
          </span>
          <span className="text-sm text-muted-foreground">
            {people.length} {people.length === 1 ? "persona" : "personas"}
          </span>
        </p>
      </Container>
      <div
        className={cn(
          "mt-4",
          moving
            ? "overflow-hidden"
            : "overflow-x-auto px-5 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden",
        )}
      >
        <ul
          ref={track}
          aria-label={GROUP_TITLES[rol]}
          onPointerLeave={() => setHover(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHover(null);
          }}
          className="flex h-60 w-max items-center gap-3 will-change-transform sm:h-76"
        >
          {Array.from({ length: copies }, (_, c) =>
            people.map((mentor, i) => {
              const idx = c * people.length + i;
              const near = hover === null ? null : Math.min(3, Math.abs(idx - hover));
              return (
                <MentorCard
                  key={`${c}-${mentor.mentor_publico_id}`}
                  mentor={mentor}
                  near={near}
                  copy={c > 0}
                  onHover={() => setHover(idx)}
                />
              );
            }),
          )}
        </ul>
      </div>
    </div>
  );
}

/**
 * Un retrato de la cinta. `near` es la distancia al que está bajo el cursor (0 = él mismo): define el tamaño
 * (lupa) y solo el 0 muestra los datos. Las copias de la cinta van ocultas para lectores de pantalla y teclado.
 */
function MentorCard({
  mentor,
  near,
  copy,
  onHover,
}: {
  mentor: PublicMentor;
  near: number | null;
  copy: boolean;
  onHover: () => void;
}) {
  const socials = [
    mentor.linkedin_url ? { href: mentor.linkedin_url, label: "LinkedIn" } : null,
    mentor.instagram_url ? { href: mentor.instagram_url, label: "Instagram" } : null,
    mentor.sitio_web_url ? { href: mentor.sitio_web_url, label: "Web" } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <li
      data-near={near ?? "none"}
      aria-hidden={copy || undefined}
      tabIndex={copy ? -1 : 0}
      aria-label={copy ? undefined : `${mentor.nombre}, ${MENTOR_ROLE_LABELS[mentor.rol]}. ${mentor.especialidad}`}
      onPointerEnter={onHover}
      onFocus={onHover}
      className={cn(
        "group relative h-28 w-40 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-navy-900 text-white outline-none",
        "transition-[width,height,box-shadow] duration-500 ease-out focus-visible:ring-4 focus-visible:ring-primary/40",
        "sm:h-40 sm:w-56",
        "data-[near=2]:sm:h-44 data-[near=2]:sm:w-60",
        "data-[near=1]:h-32 data-[near=1]:w-44 data-[near=1]:sm:h-48 data-[near=1]:sm:w-68",
        "data-[near=0]:h-56 data-[near=0]:w-[min(78vw,20rem)] data-[near=0]:shadow-raised data-[near=0]:sm:h-72 data-[near=0]:sm:w-[26rem]",
      )}
    >
      {mentor.foto_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- Retratos cargados desde el panel.
        <img
          src={mentor.foto_url}
          alt=""
          draggable={false}
          className="size-full object-cover object-[50%_30%] select-none"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center bg-linear-to-br from-primary to-navy-950 font-heading text-5xl font-black text-white/40"
        >
          {initialsOf(mentor.nombre)}
        </span>
      )}

      {/* Datos: solo en la foto bajo el cursor. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-navy-950/90 via-navy-950/35 to-transparent p-5 opacity-0 transition-opacity duration-300 group-data-[near=0]:opacity-100 group-data-[near=0]:delay-200 sm:p-6"
      >
        <p className="text-xs font-semibold text-white/80 sm:text-sm">
          {MENTOR_ROLE_LABELS[mentor.rol]}
          {mentor.institucion ? ` · ${mentor.institucion}` : ""}
        </p>
        <p className="mt-1 font-heading text-xl leading-tight font-bold tracking-[-.02em] text-balance sm:text-2xl">
          {mentor.nombre}
        </p>
        <p className="mt-1 text-sm font-medium text-white/90">{mentor.especialidad}</p>
        {socials.length > 0 && (
          <span className="pointer-events-auto mt-2 flex flex-wrap gap-x-4">
            {socials.map(({ href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-white hover:underline"
              >
                {label}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            ))}
          </span>
        )}
      </div>
    </li>
  );
}
