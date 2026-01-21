import { type HTMLAttributes } from "react";

import { DeckContext, type DeckSlide, type DeckState } from "../../core/deck";
import type { DeckTimerState } from "../../core/timer";
import { useDeck } from "../../hooks/useDeck";
import { usePresenter } from "../../hooks/usePresenter";
import type {
  DeckLocation,
  DeckRouterNavigateOptions,
} from "../../router/types";

type NextSlideDisplayProps = HTMLAttributes<HTMLDivElement>;

function findSlideById(slides: DeckSlide[], slideId: string): DeckSlide | null {
  for (const slide of slides) {
    if (slide.id === slideId) {
      return slide;
    }
  }

  return null;
}

function createPreviewDeckState(
  deck: DeckState,
  slideId: string,
  slideIndex: number,
): DeckState {
  function registerSlideSteps(_slideId: string, _stepCount: number): void {
    void _slideId;
    void _stepCount;
  }

  function startTimer(): void {}

  function resetTimer(): void {}

  function syncTimerState(_nextState: DeckTimerState): void {
    void _nextState;
  }

  function goToNext(): void {}

  function goToPrevious(): void {}

  function navigateTo(
    _location: DeckLocation,
    _opts?: DeckRouterNavigateOptions,
  ): void {
    void _location;
    void _opts;
  }

  const previewState: DeckState = {
    ...deck,
    activeSlideId: slideId,
    activeSlideIndex: slideIndex,
    step: 0,
    registerSlideSteps,
    startTimer,
    resetTimer,
    syncTimerState,
    goToNext,
    goToPrevious,
    navigateTo,
  };

  return previewState;
}

export function NextSlideDisplay({
  children,
  ...props
}: NextSlideDisplayProps) {
  const presenter = usePresenter();
  const deck = useDeck();

  if (!presenter.isPresenter) {
    const content = null;

    return content;
  }

  const nextSlideIndex = deck.activeSlideIndex + 1;
  const hasNextSlide = nextSlideIndex < deck.slideIds.length;
  const nextSlideId = hasNextSlide ? (deck.slideIds[nextSlideIndex] ?? "") : "";
  const nextSlide = findSlideById(deck.slides, nextSlideId);

  if (!nextSlide) {
    const content = (
      <div data-overture-presenter="next-slide" {...props}>
        <p aria-live="polite">No next slide.</p>
        {children}
      </div>
    );

    return content;
  }

  const previewState = createPreviewDeckState(
    deck,
    nextSlide.id,
    nextSlide.index,
  );

  const content = (
    <DeckContext.Provider value={previewState}>
      <div data-overture-presenter="next-slide" {...props}>
        {nextSlide.element}
        {children}
      </div>
    </DeckContext.Provider>
  );

  return content;
}
