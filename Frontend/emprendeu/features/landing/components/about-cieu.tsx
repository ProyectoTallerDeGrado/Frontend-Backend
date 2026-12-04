import type { ReactNode } from "react";
import Image from "next/image";
import { Mail, MapPin } from "lucide-react";

import { ABOUT } from "../content";
import { Container } from "./primitives";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./social-icons";

const SOCIAL: { label: string; href: string; icon: ReactNode; external: boolean }[] = [
  { label: "Facebook", href: ABOUT.social.facebook, icon: <FacebookIcon className="size-5" />, external: true },
  { label: "Instagram", href: ABOUT.social.instagram, icon: <InstagramIcon className="size-5" />, external: true },
  { label: "YouTube", href: ABOUT.social.youtube, icon: <YoutubeIcon className="size-5" />, external: true },
  { label: `Correo: ${ABOUT.social.email}`, href: `mailto:${ABOUT.social.email}`, icon: <Mail aria-hidden="true" className="size-5" />, external: false },
];

/**
 * Última sección de la portada: quiénes somos (CIE-U), dónde estamos —con la foto del coworking de la FCEE— y
 * las redes oficiales como iconos (Facebook, Instagram, YouTube y correo). Server Component, sin movimiento.
 */
export function AboutCieu() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="scroll-mt-20 bg-navy-950 py-24 text-white sm:py-32">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <figure className="order-last lg:order-first">
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 shadow-raised">
            <Image
              src="/brand/cieu-coworking.jpg"
              alt={ABOUT.photoAlt}
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 text-sm text-on-navy-dim">{ABOUT.photoCaption}</figcaption>
        </figure>

        <div>
          <p className="text-sm font-semibold tracking-[.2em] text-accent-bright uppercase">{ABOUT.eyebrow}</p>
          <h2
            id="nosotros-title"
            className="mt-3 font-heading text-[clamp(48px,7vw,88px)] leading-[.95] font-bold tracking-[-.04em]"
          >
            {ABOUT.title}
          </h2>
          <p className="mt-3 font-heading text-[clamp(18px,1.8vw,22px)] font-semibold text-on-navy-muted">
            {ABOUT.fullName}
          </p>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-on-navy-muted">{ABOUT.text}</p>

          <div className="mt-8 flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/8 text-accent-bright">
              <MapPin aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="font-semibold">{ABOUT.placeTitle}</p>
              <p className="mt-0.5 text-[15px] leading-relaxed text-on-navy-muted">{ABOUT.place}</p>
            </div>
          </div>

          <p className="mt-9 text-sm font-semibold text-on-navy-dim">{ABOUT.socialTitle}</p>
          <ul className="mt-3 flex flex-wrap items-center gap-3">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  aria-label={s.label}
                  title={s.label}
                  {...(s.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex size-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white outline-none transition-colors duration-200 hover:border-accent-bright hover:bg-accent-bright hover:text-white focus-visible:ring-4 focus-visible:ring-white/40"
                >
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={`mailto:${ABOUT.social.email}`}
            className="mt-4 inline-block text-[15px] font-medium text-on-navy-muted underline-offset-4 outline-none hover:text-white hover:underline focus-visible:underline"
          >
            {ABOUT.social.email}
          </a>
        </div>
      </Container>
    </section>
  );
}
