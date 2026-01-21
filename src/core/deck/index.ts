import { createContext } from "react";

import type { DeckMode } from "../../router/types";

export type DeckDirection = "forward" | "backward";

export type DeckState = {
  slideIds: string[];
  activeSlideId: string;
  activeSlideIndex: number;
  step: number;
  mode: DeckMode;
  direction: DeckDirection;
  registerSlideSteps: (slideId: string, stepCount: number) => void;
  goToNext: () => void;
  goToPrevious: () => void;
};

export const DeckContext = createContext<DeckState | null>(null);
