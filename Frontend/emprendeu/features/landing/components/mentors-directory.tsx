"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";

import type { MentorRole, PublicMentor } from "@/features/ecosystem";
import { initialsOf, MENTOR_ROLE_LABELS } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

import { useMotionStore } from "../stores/motion-store";
import { Container, SectionHeading } from "./primitives";

const GROUP_TITLES = { docente: "Docentes", jurado: "Jurados" } as const;

type Entry =
  | { key: string; kind: "cover"; rol: MentorRole; total: number; people: PublicMentor[] }
  | { key: string; kind: "person"; mentor: PublicMentor };

/**
 * Sección humana unificada: resume el acompañamiento real detrás de la app y presenta el
 * directorio público de docentes y jurados especialistas con sus perfiles y enlaces a redes.
 */
export function MentorsDirectory({ mentors }: { mentors: PublicMentor[] }) {
  // Una sola tira: la portada de cada rol es un panel más, que se achica como los retratos.
  const entries: Entry[] = (["docente", "jurado"] as const).flatMap((rol) => {
    const items = mentors.filter((m) => m.rol === rol);
    if (items.length === 0) return [];
    return [
      { key: `cover-${rol}`, kind: "cover" as const, rol, total: items.length, people: items },
      ...items.map((mentor) => ({ key: `m-${mentor.mentor_publico_id}`, kind: "person" as const, mentor })),
    ];
  });

  const [active, setActive] = useState<string | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const activeKey = entries.some((e) => e.key === active) ? active : (entries[0]?.key ?? null);

  // Recorrido automático: pasa de panel cada 4,5 s y se detiene al interactuar, con «Pausar animaciones»
  // o con movimiento reducido.
  const paused = useMotionStore((st) => st.paused);
  const [hold, setHold] = useState(false);
  const count = entries.length;
  useEffect(() => {
    if (paused || hold || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActive((cur) => {
        const i = entries.findIndex((e) => e.key === cur);
        return entries[(i + 1) % count].key;
      });
    }, 4500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- entries se recalcula en cada render y solo cambia con `count`.
  }, [paused, hold, count]);

  // Con muchas personas la tira se desplaza sola: mientras el panel activo se abre, la tira lo mantiene
  // centrado cuadro a cuadro, para que ensanchar y desplazar sea un solo movimiento.
  const strip = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const box = strip.current;
    const panel = activeKey ? buttons.current.get(activeKey)?.parentElement : null;
    if (!box || !panel || box.scrollWidth <= box.clientWidth) return;
    let frame = 0;
    const start = performance.now();
    const follow = (now: number) => {
      box.scrollLeft = panel.offsetLeft - (box.clientWidth - panel.offsetWidth) / 2;
      if (now - start < 800) frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [activeKey]);

  const bind = (key: string, index: number) => ({
    active: key === activeKey,
    onActivate: () => setActive(key),
    onStep: (delta: number) => {
      const next = entries[(index + delta + entries.length) % entries.length];
      setActive(next.key);
      buttons.current.get(next.key)?.focus();
    },
    registerButton: (el: HTMLButtonElement | null) => {
      if (el) buttons.current.set(key, el);
      else buttons.current.delete(key);
    },
  });

  return (
    <section
      id="mentores"
      aria-labelledby="mentores-title"
      className="scroll-mt-20 border-y border-border bg-card py-24 sm:py-28"
    >
      <Container>
        <SectionHeading id="mentores-title" size="md" className="max-w-[20ch]">
          Detrás de la app, docentes y jurados especialistas.
        </SectionHeading>

        {entries.length > 0 && (
          <ul
            ref={strip}
            aria-label="Docentes y jurados"
            onMouseEnter={() => setHold(true)}
            onMouseLeave={() => setHold(false)}
            onFocus={() => setHold(true)}
            onBlur={() => setHold(false)}
            onTouchStart={() => setHold(true)}
            className="landing-panel-in mt-12 flex flex-col gap-2 lg:flex-row lg:overflow-x-auto lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden"
          >
            {entries.map((entry, index) =>
              entry.kind === "cover" ? (
                <CoverPanel key={entry.key} rol={entry.rol} total={entry.total} people={entry.people} {...bind(entry.key, index)} />
              ) : (
                <PortraitPanel key={entry.key} mentor={entry.mentor} {...bind(entry.key, index)} />
              ),
            )}
          </ul>
        )}
      </Container>
    </section>
  );
}

const ROLE_TONE = {
  docente: "bg-linear-to-br from-primary to-navy-950",
  jurado: "bg-linear-to-br from-navy-900 to-accent-bright/80",
} as const;

/**
 * Panel vertical de retrato: colapsado muestra el rostro y el nombre en vertical; activo se expande y
 * revela especialidad, biografía y enlaces. Sin foto, el retrato es un marcador con las iniciales.
 */
function PortraitPanel({
  mentor,
  active,
  onActivate,
  onStep,
  registerButton,
}: {
  mentor: PublicMentor;
  active: boolean;
  onActivate: () => void;
  onStep: (delta: number) => void;
  registerButton: (el: HTMLButtonElement | null) => void;
}) {
  const socials = [
    mentor.linkedin_url ? { href: mentor.linkedin_url, label: "LinkedIn" } : null,
    mentor.instagram_url ? { href: mentor.instagram_url, label: "Instagram" } : null,
    mentor.sitio_web_url ? { href: mentor.sitio_web_url, label: "Web" } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") onStep(1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") onStep(-1);
    else return;
    e.preventDefault();
  };

  return (
    <li
      data-active={active}
      className={cn(
        "group relative h-20 overflow-hidden rounded-2xl text-white transition-[flex,height] duration-700 ease-enter",
        "data-[active=true]:h-[34rem] lg:h-[34rem] lg:min-w-[5.5rem] lg:flex-[1_1_5.5rem] lg:data-[active=true]:flex-[5_0_30rem]",
        ROLE_TONE[mentor.rol],
      )}
    >
      {/* Retrato */}
      {mentor.foto_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- Retratos cargados desde el panel.
        <img src={mentor.foto_url} alt="" className="absolute inset-0 size-full object-cover mix-blend-luminosity" />
      ) : (
        <span
          aria-hidden="true"
          className="absolute -right-4 -bottom-10 font-heading text-[clamp(9rem,22vw,17rem)] leading-none font-black tracking-[-.06em] text-white/15 select-none transition-opacity duration-300 max-lg:group-data-[active=false]:opacity-0"
        >
          {initialsOf(mentor.nombre)}
        </span>
      )}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/30 to-transparent transition-opacity duration-500 group-data-[active=true]:opacity-100",
          // Con foto, el velo queda también colapsado para que el nombre se lea.
          mentor.foto_url ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Nombre mientras está colapsado */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-20 items-center gap-3 px-5 transition-opacity duration-300 group-data-[active=true]:opacity-0 lg:inset-0 lg:h-auto lg:items-end lg:justify-center lg:px-0 lg:pb-7">
        <span className="font-heading text-lg font-bold tracking-[-.01em] lg:rotate-180 lg:text-xl lg:[writing-mode:vertical-rl]">
          {mentor.nombre}
        </span>
        <span className="text-xs font-medium text-white/75 lg:hidden">{MENTOR_ROLE_LABELS[mentor.rol]}</span>
      </div>

      {/* Control que expande el panel */}
      <button
        ref={registerButton}
        type="button"
        aria-expanded={active}
        aria-label={`${mentor.nombre}, ${MENTOR_ROLE_LABELS[mentor.rol]}`}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        onPointerEnter={(e) => e.pointerType === "mouse" && onActivate()}
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-white/70 focus-visible:ring-inset"
      />

      {/* Ficha, visible solo con el panel activo */}
      <div className="pointer-events-none invisible absolute inset-x-0 bottom-0 z-20 p-6 opacity-0 transition-[opacity,visibility] duration-300 group-data-[active=true]:visible group-data-[active=true]:opacity-100 group-data-[active=true]:delay-200 sm:p-8 lg:w-[28rem]">
        <p className="text-sm font-semibold text-white/80">
          {MENTOR_ROLE_LABELS[mentor.rol]}
          {mentor.institucion ? ` · ${mentor.institucion}` : ""}
        </p>
        <h3 className="mt-2 font-heading text-3xl leading-tight font-bold tracking-[-.02em] text-balance">
          {mentor.nombre}
        </h3>
        <p className="mt-2 text-base font-medium text-white/90">{mentor.especialidad}</p>
        {mentor.biografia && <p className="mt-3 text-sm leading-relaxed text-white/80">{mentor.biografia}</p>}
        {socials.length > 0 && (
          <div className="pointer-events-auto mt-4 flex flex-wrap gap-x-5 border-t border-white/25 pt-2">
            {socials.map(({ href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} de ${mentor.nombre}`}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-white outline-none hover:underline focus-visible:underline"
              >
                {label}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}

/**
 * Panel de portada de un rol: activo muestra el título grande y cuántas personas hay; colapsado se
 * achica con el mismo gesto que los retratos y deja el nombre del rol en vertical.
 */
function CoverPanel({
  rol,
  total,
  people,
  active,
  onActivate,
  onStep,
  registerButton,
}: {
  rol: MentorRole;
  total: number;
  people: PublicMentor[];
  active: boolean;
  onActivate: () => void;
  onStep: (delta: number) => void;
  registerButton: (el: HTMLButtonElement | null) => void;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") onStep(1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") onStep(-1);
    else return;
    e.preventDefault();
  };

  return (
    <li
      data-active={active}
      className={cn(
        "group relative h-20 overflow-hidden rounded-2xl text-white transition-[flex,height] duration-700 ease-enter",
        "data-[active=true]:h-[34rem] lg:h-[34rem] lg:min-w-[5.5rem] lg:flex-[1_1_5.5rem] lg:data-[active=true]:flex-[5_0_30rem]",
        ROLE_TONE[rol],
      )}
    >
      {/* Rostros de quienes siguen: un mosaico que se ve con el panel abierto */}
      <div
        aria-hidden="true"
        className="absolute inset-0 grid grid-cols-2 gap-1 p-1 opacity-0 transition-opacity duration-500 group-data-[active=true]:opacity-100 sm:grid-cols-3"
      >
        {people.slice(0, 6).map((m, i) => (
          <div
            key={m.mentor_publico_id}
            style={{ transitionDelay: `${i * 70}ms` }}
            className="relative overflow-hidden rounded-xl bg-white/10 opacity-0 transition-[opacity,transform] duration-500 group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 translate-y-4"
          >
            {m.foto_url ? (
              // eslint-disable-next-line @next/next/no-img-element -- Retratos cargados desde el panel.
              <img src={m.foto_url} alt="" className="size-full object-cover" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center font-heading text-5xl font-black text-white/40">
                {initialsOf(m.nombre)}
              </span>
            )}
          </div>
        ))}
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/30 to-transparent opacity-0 transition-opacity duration-500 group-data-[active=true]:opacity-100"
      />

      {/* Colapsado: el rol en vertical */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-20 items-center gap-3 px-5 transition-opacity duration-300 group-data-[active=true]:opacity-0 lg:inset-0 lg:h-auto lg:items-end lg:justify-center lg:px-0 lg:pb-7">
        <span className="font-heading text-lg font-bold tracking-[-.01em] lg:rotate-180 lg:text-xl lg:[writing-mode:vertical-rl]">
          {GROUP_TITLES[rol]}
        </span>
      </div>

      <button
        ref={registerButton}
        type="button"
        aria-expanded={active}
        aria-label={`${GROUP_TITLES[rol]}, ${total}`}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        onPointerEnter={(e) => e.pointerType === "mouse" && onActivate()}
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-white/70 focus-visible:ring-inset"
      />

      {/* Activo: título grande */}
      <div className="pointer-events-none invisible absolute inset-x-0 bottom-0 z-20 p-6 opacity-0 transition-[opacity,visibility] duration-300 group-data-[active=true]:visible group-data-[active=true]:opacity-100 group-data-[active=true]:delay-200 sm:p-8 lg:w-[28rem]">
        <p className="text-sm font-semibold text-white/80">
          {total} {total === 1 ? "persona" : "personas"}
        </p>
        <h3 className="mt-2 font-heading text-[clamp(3rem,7vw,5.5rem)] leading-none font-black tracking-[-.04em]">
          {GROUP_TITLES[rol]}
        </h3>
      </div>
    </li>
  );
}
