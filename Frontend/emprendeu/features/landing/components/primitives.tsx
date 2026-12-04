import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Piezas comunes de la landing: botón, contenedor y títulos de sección. Viven en la feature porque
 * su forma (escala tipográfica grande, acento coral) es propia de la página pública, no del panel.
 */

const VARIANTS = {
  accent: "bg-accent-bright font-bold text-on-accent shadow-glow-accent hover:brightness-95 focus-visible:ring-white/50",
  primary: "bg-primary font-bold text-white hover:bg-primary-hover focus-visible:ring-primary/30",
  ghost: "font-semibold text-white hover:bg-white/10 focus-visible:ring-white/40",
} as const;

const SIZES = {
  sm: "min-h-11 px-4 text-[15px]",
  md: "min-h-14 px-7 text-base",
  lg: "min-h-16 px-9 text-lg",
} as const;

type LandingButtonProps = ComponentProps<typeof Link> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
};

export function LandingButton({ variant = "accent", size = "md", className, ...props }: LandingButtonProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center gap-2 rounded-xl outline-none transition-[filter,background-color] duration-200 focus-visible:ring-4",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1240px] px-5 sm:px-8", className)}>{children}</div>;
}

const HEADING_SIZES = {
  lg: "text-[clamp(32px,4vw,52px)] leading-[1.08]",
  md: "text-[clamp(28px,3.4vw,42px)] leading-[1.1]",
} as const;

export function SectionHeading({
  id,
  size = "lg",
  className,
  children,
}: {
  id: string;
  size?: keyof typeof HEADING_SIZES;
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2 id={id} className={cn("max-w-[20ch] font-heading font-semibold tracking-[-.02em] text-balance", HEADING_SIZES[size], className)}>
      {children}
    </h2>
  );
}

export function SectionLead({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("mt-5 max-w-[56ch] text-lg leading-relaxed text-muted-foreground", className)}>{children}</p>;
}

/**
 * Nodo de la línea coral que baja por «Cómo postular» y «Preguntas» (`apply-path.tsx`): se centra en el borde
 * izquierdo de su bloque (que deja `pl-12 sm:pl-20` de aire) y se rellena cuando la línea llega (`data-lit`).
 */
export function PathNode({ className }: { className?: string }) {
  return (
    <span
      data-path-node
      aria-hidden="true"
      className={cn(
        "absolute size-4 -translate-x-1/2 rounded-full border-[3px] border-accent-bright bg-navy-950 transition-[background-color,box-shadow] duration-300 data-[lit=true]:bg-accent-bright data-[lit=true]:shadow-[0_0_0_6px_color-mix(in_oklab,var(--accent-bright)_25%,transparent)]",
        className,
      )}
    />
  );
}

/** Retraso de la entrada CSS (`.landing-rise`, `.landing-pop`). */
export const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;
