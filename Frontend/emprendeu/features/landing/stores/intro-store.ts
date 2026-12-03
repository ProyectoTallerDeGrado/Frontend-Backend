import { create } from "zustand";

/**
 * Si la pantalla de carga de la portada ya terminó. Lo pesado que no hace falta para la entrada (Foki en 3D)
 * espera a esta señal para no robarle cuadros a la animación.
 */
type IntroState = {
  done: boolean;
  finish: () => void;
};

export const useIntroStore = create<IntroState>((set) => ({
  done: false,
  finish: () => set({ done: true }),
}));
