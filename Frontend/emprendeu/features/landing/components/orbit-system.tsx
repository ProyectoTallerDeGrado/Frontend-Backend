import { CORE_R, DOT_R, PHASE_COUNT, RINGS, restingRing, restingSat, SATELLITES } from "../hero-morph";

/**
 * Órbita del hero en una caja de 600 × 600 (SVG): anillos, núcleo (la idea) y los satélites como círculos
 * pequeños del color de cada cosa que da el CIE-U. Este marcado es el estado de reposo (lo pinta el servidor);
 * `useHeroMorph` lo mueve en cada cuadro: el giro, el zoom con el scroll y la transformación en «El camino»
 * (por eso trae ya el camino, el punto que nace del núcleo y los seis nodos, ocultos). Los elementos se
 * marcan con `data-*` para que el hook los encuentre.
 */
export function OrbitSystem() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px] select-none">
      <svg aria-hidden="true" viewBox="0 0 600 600" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <radialGradient id="hero-core-glow">
            <stop offset="55%" stopColor="var(--primary)" stopOpacity=".55" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Núcleo: la idea, con su resplandor. */}
        <g data-core>
          <circle cx="300" cy="300" r={CORE_R * 1.45} fill="url(#hero-core-glow)" />
          <circle cx="300" cy="300" r={CORE_R} fill="var(--primary)" />
        </g>

        {RINGS.map((ring, i) => (
          <path
            key={ring.r}
            data-ring={i}
            d={restingRing(i)}
            fill="none"
            stroke="currentColor"
            strokeOpacity={ring.opacity}
            strokeWidth="1.5"
            strokeDasharray={ring.dashed ? "4 9" : undefined}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {/* El camino que se dibuja al final (mismo trazo coral que «El camino»). */}
        <path
          data-wave
          d=""
          fill="none"
          stroke="var(--accent-bright)"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
          vectorEffect="non-scaling-stroke"
          className="[filter:drop-shadow(0_0_6px_var(--accent-bright))]"
        />

        {/* Los seis nodos de las fases, con el estilo de los de «El camino». */}
        <g data-nodes opacity="0">
          {Array.from({ length: PHASE_COUNT }, (_, k) => (
            <circle
              key={k}
              data-node={k}
              data-lit="false"
              cx="300"
              cy="300"
              r="6"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              className="fill-navy-950 stroke-white/30 transition-[fill,stroke] duration-500 data-[lit=true]:fill-accent-bright data-[lit=true]:stroke-white"
            />
          ))}
        </g>

        {SATELLITES.map((s, i) => {
          const at = restingSat(i);
          return (
            <circle
              key={i}
              data-sat={i}
              cx={at.x.toFixed(1)}
              cy={at.y.toFixed(1)}
              r={DOT_R}
              fill={s.fill}
              stroke={s.stroke}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              className="transition-[fill,stroke] duration-300 data-[landed=true]:fill-navy-950 data-[landed=true]:stroke-white/30 data-[landed=true]:stroke-2"
            />
          );
        })}
        {/* La sexta fase: nace del núcleo durante la transformación. */}
        <circle data-born cx="300" cy="300" r="0" fill="white" />
      </svg>
    </div>
  );
}
