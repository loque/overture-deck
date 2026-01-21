import { createContext } from "react";

import type { DeckMode } from "../../router/types";

export type DeckState = {
  slideIds: string[];
  activeSlideId: string;
  activeSlideIndex: number;
  step: number;
  mode: DeckMode;
  registerSlideSteps: (slideId: string, stepCount: number) => void;
  goToNext: () => void;
  goToPrevious: () => void;
};

export const DeckContext = createContext<DeckState | null>(null);
