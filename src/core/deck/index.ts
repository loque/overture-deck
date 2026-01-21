import { createContext } from "react";

import type { DeckMode } from "../../router/types";

export type DeckState = {
  slideIds: string[];
  activeSlideId: string;
  activeSlideIndex: number;
  step: number;
  mode: DeckMode;
};

export const DeckContext = createContext<DeckState | null>(null);
