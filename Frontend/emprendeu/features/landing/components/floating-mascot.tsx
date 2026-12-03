"use client";

import { useEffect, useRef, useState } from "react";

import { MascotAvatar } from "@/components/mascot";

import { FLOATING_MASCOT } from "../content";
import {
  nextPhraseIndex,
  resolveFloatingMascotState,
  REST_AFTER_MS,
  SAD_AFTER_MS,
  type MascotIdle,
} from "../mascot-mood";
import { useIntroStore } from "../stores/intro-store";

const PHRASE_MS = 5_000;

/**
 * Foki flotando abajo a la derecha: se alegra al pasar el mouse, suelta una frase motivadora al hacer
 * clic y, si nadie le hace caso, primero se duerme y después se pone triste.
 */
export function FloatingMascot() {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [idle, setIdle] = useState<MascotIdle>("awake");
  const [phrase, setPhrase] = useState<string | null>(null);
  /** Cambia en cada clic para reiniciar los temporizadores. */
  const [clicks, setClicks] = useState(0);
  const phraseIndex = useRef(-1);
  const attended = hovered || focused;

  // El abandono se cuenta desde la última atención a Foki, no desde la actividad en el resto de la página.
  useEffect(() => {
    if (attended) return;
    const rest = window.setTimeout(() => setIdle("resting"), REST_AFTER_MS);
    const sad = window.setTimeout(() => setIdle("sad"), SAD_AFTER_MS);
    return () => {
      window.clearTimeout(rest);
      window.clearTimeout(sad);
    };
  }, [attended, clicks]);

  useEffect(() => {
    if (!phrase) return;
    const id = window.setTimeout(() => setPhrase(null), PHRASE_MS);
    return () => window.clearTimeout(id);
  }, [phrase, clicks]);

  const state = resolveFloatingMascotState({ attended, speaking: phrase !== null, idle });
  // Foki (WebGL) se monta cuando termina la pantalla de carga: crear la escena 3D trabaría la entrada.
  const introDone = useIntroStore((s) => s.done);

  function cheer() {
    phraseIndex.current = nextPhraseIndex(phraseIndex.current, FLOATING_MASCOT.phrases.length, Math.random());
    setPhrase(FLOATING_MASCOT.phrases[phraseIndex.current]);
    setIdle("awake");
    setClicks((n) => n + 1);
  }

  if (!introDone) return null;

  return (
    <>
      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-28 z-40 sm:right-6 sm:bottom-30">
        {phrase && (
          <p className="help-chat-in max-w-[min(260px,calc(100vw-2rem))] rounded-2xl rounded-br-md border border-border bg-card px-4 py-3 text-sm font-semibold text-card-foreground shadow-overlay">
            {phrase}
          </p>
        )}
      </div>
      <button
        type="button"
        data-mascot-state={state}
        aria-label={FLOATING_MASCOT.buttonLabel}
        onClick={cheer}
        // Solo mouse: en pantallas táctiles el «hover» se quedaría pegado y Foki nunca dormiría.
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          setHovered(true);
          setIdle("awake");
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={(e) => {
          if (!e.currentTarget.matches(":focus-visible")) return;
          setFocused(true);
          setIdle("awake");
        }}
        onBlur={() => setFocused(false)}
        className="fixed right-3 bottom-3 z-40 flex h-24 w-[82px] cursor-pointer items-center justify-center rounded-2xl bg-transparent outline-none transition-transform duration-200 hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/40 sm:right-5 sm:bottom-4"
      >
        <MascotAvatar estado={state} className="size-full drop-shadow-[0_10px_18px_rgba(15,23,42,0.28)]" />
      </button>
    </>
  );
}
