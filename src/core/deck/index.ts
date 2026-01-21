import { type ReactElement, createContext } from "react";

import type {
  DeckLocation,
  DeckMode,
  DeckRouterNavigateOptions,
} from "../../router/types";
import type { DeckTimerState } from "../timer";

export type DeckDirection = "forward" | "backward";

export type DeckSlide = {
  id: string;
  element: ReactElement;
  index: number;
};

export type DeckState = {
  slides: DeckSlide[];
  slideIds: string[];
  activeSlideId: string;
  activeSlideIndex: number;
  step: number;
  mode: DeckMode;
  direction: DeckDirection;
  timerState: DeckTimerState;
  registerSlideSteps: (slideId: string, stepCount: number) => void;
  startTimer: () => void;
  resetTimer: () => void;
  syncTimerState: (nextState: DeckTimerState) => void;
  goToNext: () => void;
  goToPrevious: () => void;
  navigateTo: (
    location: DeckLocation,
    opts?: DeckRouterNavigateOptions,
  ) => void;
};

export const DeckContext = createContext<DeckState | null>(null);
