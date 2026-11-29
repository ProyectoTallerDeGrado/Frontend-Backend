import { cn } from "@/lib/utils";

import { ORBIT_LABELS } from "../content";

/** Radio de cada anillo en unidades del viewBox (600 × 600, centro en 300) y su vuelta completa en segundos. */
const RINGS = [
  { r: 120, period: 60, dashed: false },
  { r: 195, period: 90, dashed: true },
  { r: 270, period: 130, dashed: false },
] as const;

/** Satélites: etiqueta, anillo y ángulo inicial (grados, 0 = arriba). */
const SATELLITES: { label: (typeof ORBIT_LABELS)[number]; ring: 0 | 1 | 2; angle: number; tone: string }[] = [
  // Ningún satélite va en el anillo interior: ahí la etiqueta tapaba el «Tu idea» del núcleo.
  { label: "Retos y XP", ring: 1, angle: 46, tone: "bg-primary text-white ring-1 ring-white/30" },
  { label: "Mentorías", ring: 1, angle: -48, tone: "bg-white text-navy-950" },
  { label: "Comunidad", ring: 1, angle: 140, tone: "bg-navy-900 text-white ring-1 ring-white/30" },
  { label: "Coach IA", ring: 2, angle: 220, tone: "bg-accent-bright text-on-accent" },
  { label: "Capacitaciones", ring: 2, angle: 28, tone: "bg-navy-900 text-white ring-1 ring-white/30" },
];

/**
 * Sistema orbital del hero: el núcleo «Tu idea», tres anillos y satélites con lo que da el CIE-U.
 * Solo CSS: cada brazo gira a la velocidad de su anillo (el ángulo inicial es un retraso negativo) y la
 * etiqueta contrarrota para quedar derecha. Los bucles llevan `.landing-ambient` (se pausan).
 */
export function OrbitSystem() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px] select-none">
      <svg aria-hidden="true" viewBox="0 0 600 600" className="absolute inset-0 size-full overflow-visible">
        {RINGS.map((ring) => (
          <circle
            key={ring.r}
            cx="300"
            cy="300"
            r={ring.r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={ring.dashed ? 0.35 : 0.22}
            strokeWidth="1.5"
            strokeDasharray={ring.dashed ? "4 9" : undefined}
          />
        ))}
      </svg>

      {/* Núcleo: la idea. */}
      <div aria-hidden="true" className="absolute top-1/2 left-1/2 flex size-[30%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-center text-white shadow-glow-primary">
        <span className="font-heading text-[clamp(15px,2.4vw,22px)] leading-tight font-semibold">Tu idea</span>
      </div>

      <div aria-hidden="true" className="absolute inset-0">
        {SATELLITES.map((s) => {
          const ring = RINGS[s.ring];
          const offset = `${-(((s.angle % 360) + 360) % 360 / 360) * ring.period}s`;
          return (
            <div
              key={s.label}
              className="landing-ambient pointer-events-none absolute inset-0 animate-[orbit-spin_var(--p)_linear_infinite]"
              style={{ "--p": `${ring.period}s`, animationDelay: offset } as React.CSSProperties}
            >
              <div className="absolute left-1/2" style={{ top: `${50 - (ring.r / 600) * 100}%` }}>
                <span className="absolute -translate-x-1/2 -translate-y-1/2">
                  <span
                    className={cn(
                      "landing-ambient inline-flex animate-[orbit-spin-reverse_var(--p)_linear_infinite] items-center rounded-full px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap sm:text-sm",
                      s.tone,
                    )}
                    style={{ animationDelay: offset }}
                  >
                    {s.label}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
