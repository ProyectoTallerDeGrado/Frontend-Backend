import type { Ally } from "@/features/ecosystem";
import { initialsOf } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

/** Anillos en unidades del viewBox (600 × 600): radio, vuelta completa en segundos y sentido. */
const RINGS = [
  { r: 115, period: 80, reverse: false },
  { r: 195, period: 120, reverse: true },
  { r: 270, period: 170, reverse: false },
] as const;

/** Reparte los aliados entre los anillos en proporción a su circunferencia (método del mayor resto). */
function distribute(total: number): number[] {
  if (total <= 3) return [0, total, 0];
  const sum = RINGS.reduce((acc, ring) => acc + ring.r, 0);
  const exact = RINGS.map((ring) => (ring.r / sum) * total);
  const counts = exact.map(Math.floor);
  let left = total - counts.reduce((acc, n) => acc + n, 0);
  exact
    .map((value, i) => ({ i, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest)
    .forEach(({ i }) => {
      if (left-- > 0) counts[i] += 1;
    });
  return counts;
}

function Planet({ ally }: { ally: Ally }) {
  const face = ally.logo_url ? (
    // eslint-disable-next-line @next/next/no-img-element -- Logotipos externos administrables desde el panel.
    <img src={ally.logo_url} alt="" className="size-[68%] object-contain" />
  ) : (
    <span aria-hidden="true" className="font-heading text-lg font-bold text-primary sm:text-xl">
      {initialsOf(ally.nombre)}
    </span>
  );
  const classes =
    "pointer-events-auto flex size-full items-center justify-center rounded-full bg-white shadow-overlay ring-2 ring-white/40 outline-none transition-transform duration-300 hover:scale-110 focus-visible:scale-110 focus-visible:ring-4 focus-visible:ring-accent-bright";

  return ally.sitio_web_url ? (
    <a
      href={ally.sitio_web_url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${ally.nombre} (se abre en una pestaña nueva)`}
      title={ally.nombre}
      className={classes}
    >
      {face}
    </a>
  ) : (
    <span role="img" aria-label={ally.nombre} title={ally.nombre} className={classes}>
      {face}
    </span>
  );
}

/**
 * Órbita de aliados: cada aliado es un planeta que gira en su anillo (los anillos alternan el sentido).
 * Solo CSS: el brazo gira y el planeta contrarrota para quedar derecho. Los bucles llevan `.landing-ambient`
 * (se detienen con «Pausar animaciones») y todo se frena al pasar el mouse para poder pulsar un logo.
 */
export function AlliesOrbit({ allies }: { allies: Ally[] }) {
  const counts = distribute(allies.length);
  const groups = counts.map((count, i) => allies.slice(counts.slice(0, i).reduce((acc, n) => acc + n, 0), counts.slice(0, i + 1).reduce((acc, n) => acc + n, 0)));

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px] select-none [&:hover_*]:[animation-play-state:paused]">
      <svg aria-hidden="true" viewBox="0 0 600 600" className="absolute inset-0 size-full overflow-visible text-on-navy-dim">
        {RINGS.map((ring, i) => (
          <circle
            key={ring.r}
            cx="300"
            cy="300"
            r={ring.r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={i === 1 ? 0.35 : 0.22}
            strokeWidth="1.5"
            strokeDasharray={i === 1 ? "4 9" : undefined}
          />
        ))}
      </svg>

      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 flex size-[26%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-center text-white shadow-glow-primary"
      >
        <span className="font-heading text-[clamp(13px,2vw,19px)] leading-tight font-semibold">Aliados</span>
      </div>

      <ul aria-label="Aliados institucionales" className="absolute inset-0">
        {RINGS.flatMap((ring, ringIndex) => {
          const group = groups[ringIndex];
          return group.map((ally, n) => {
            // Anillos vecinos desfasados medio paso para que no queden alineados.
            const angle = (n / group.length) * 360 + ringIndex * 40;
            const offset = `${-(angle / 360) * ring.period}s`;
            const [armSpin, planetSpin] = ring.reverse
              ? ["orbit-spin-reverse", "orbit-spin"]
              : ["orbit-spin", "orbit-spin-reverse"];
            return (
              <li
                key={ally.aliado_id}
                className={cn("landing-ambient pointer-events-none absolute inset-0 list-none")}
                style={{ animation: `${armSpin} ${ring.period}s linear infinite`, animationDelay: offset }}
              >
                <div className="absolute left-1/2" style={{ top: `${50 - (ring.r / 600) * 100}%` }}>
                  <div className="absolute size-[clamp(52px,12vw,76px)] -translate-x-1/2 -translate-y-1/2">
                    <div
                      className="landing-ambient size-full"
                      style={{ animation: `${planetSpin} ${ring.period}s linear infinite`, animationDelay: offset }}
                    >
                      <Planet ally={ally} />
                    </div>
                  </div>
                </div>
              </li>
            );
          });
        })}
      </ul>
    </div>
  );
}
