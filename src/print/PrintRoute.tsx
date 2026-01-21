import { type HTMLAttributes, type ReactNode, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  DeckContext,
  type DeckDirection,
  type DeckSlide,
  type DeckState,
} from "../core/deck";
import { NotesRegistryContext, type NotesRegistry } from "../core/notes";
import { createTimerState, type DeckTimerState } from "../core/timer";
import type { DeckLocation, DeckRouterNavigateOptions } from "../router/types";
import { collectDeckSlides } from "../components/primitives/slideRegistry";
import {
  getFlattenedStepsForSlide,
  parseStepFlatteningMode,
  type StepFlatteningMode,
} from "./stepFlattening";

type PrintRouteProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
};

type SlideStepCounts = Map<string, number>;

type PrintPage = {
  slide: DeckSlide;
  step: number;
};

type PrintSlidePageProps = {
  slide: DeckSlide;
  slides: DeckSlide[];
  slideIds: string[];
  step: number;
  registerSlideSteps: (slideId: string, stepCount: number) => void;
};

function normalizeStepCount(rawCount: number): number {
  const finiteCount = Number.isFinite(rawCount) ? rawCount : 0;
  const integerCount = Math.floor(finiteCount);
  const normalizedCount = Math.max(0, integerCount);

  return normalizedCount;
}

function getSlideStepCount(
  stepCounts: SlideStepCounts,
  slideId: string,
): number {
  const storedCount = stepCounts.get(slideId);
  const hasStoredCount = typeof storedCount === "number";
  const countValue = hasStoredCount ? storedCount : 0;
  const normalizedCount = normalizeStepCount(countValue);

  return normalizedCount;
}

function getSlideIds(slides: DeckSlide[]): string[] {
  const slideIds: string[] = [];

  for (const slide of slides) {
    slideIds.push(slide.id);
  }

  return slideIds;
}

function getPrintPages(
  slides: DeckSlide[],
  stepCounts: SlideStepCounts,
  flattening: StepFlatteningMode,
): PrintPage[] {
  const pages: PrintPage[] = [];

  for (const slide of slides) {
    const stepCount = getSlideStepCount(stepCounts, slide.id);
    const steps = getFlattenedStepsForSlide(stepCount, flattening);

    for (const step of steps) {
      const page: PrintPage = { slide, step };

      pages.push(page);
    }
  }

  return pages;
}

function getDefaultDirection(): DeckDirection {
  const direction: DeckDirection = "forward";

  return direction;
}

function createNotesRegistry(): NotesRegistry {
  function registerNotes(slideId: string, notes: ReactNode | null): void {
    void slideId;
    void notes;
  }

  function getNotes(slideId: string): ReactNode | null {
    void slideId;

    const notes: ReactNode | null = null;

    return notes;
  }

  const notesRegistry: NotesRegistry = {
    registerNotes,
    getNotes,
  };

  return notesRegistry;
}

function PrintSlidePage({
  slide,
  slides,
  slideIds,
  step,
  registerSlideSteps,
}: PrintSlidePageProps) {
  const notesRegistry = useMemo(() => createNotesRegistry(), []);
  const timerState = useMemo(() => createTimerState(), []);

  const deckState = useMemo<DeckState>(() => {
    function startTimer(): void {
      return;
    }

    function resetTimer(): void {
      return;
    }

    function syncTimerState(nextState: DeckTimerState): void {
      void nextState;
    }

    function goToNext(): void {
      return;
    }

    function goToPrevious(): void {
      return;
    }

    function navigateTo(
      location: DeckLocation,
      opts?: DeckRouterNavigateOptions,
    ): void {
      void location;
      void opts;
    }

    const direction = getDefaultDirection();

    const deckStateValue: DeckState = {
      slides,
      slideIds,
      activeSlideId: slide.id,
      activeSlideIndex: slide.index,
      step,
      mode: "audience",
      direction,
      timerState,
      registerSlideSteps,
      startTimer,
      resetTimer,
      syncTimerState,
      goToNext,
      goToPrevious,
      navigateTo,
    };

    return deckStateValue;
  }, [registerSlideSteps, slide, slideIds, slides, step, timerState]);

  const content = (
    <NotesRegistryContext.Provider value={notesRegistry}>
      <DeckContext.Provider value={deckState}>
        <section
          className="flex min-h-screen flex-col"
          data-overture-deck="print-page"
          data-slide-id={slide.id}
          data-step={step}
        >
          {slide.element}
        </section>
      </DeckContext.Provider>
    </NotesRegistryContext.Provider>
  );

  return content;
}

export function PrintRoute({ children, className, ...props }: PrintRouteProps) {
  const [searchParams] = useSearchParams();
  const flattening = parseStepFlatteningMode(searchParams.get("flatten"));
  const slides = useMemo(() => collectDeckSlides(children), [children]);
  const [stepCounts, setStepCounts] = useState<SlideStepCounts>(
    () => new Map(),
  );
  const slideIds = useMemo(() => getSlideIds(slides), [slides]);
  const pages = useMemo(
    () => getPrintPages(slides, stepCounts, flattening),
    [slides, stepCounts, flattening],
  );

  function registerSlideSteps(slideId: string, stepCount: number): void {
    const normalizedCount = normalizeStepCount(stepCount);

    setStepCounts((currentCounts) => {
      const previousCount = currentCounts.get(slideId);
      const hasChanged = previousCount !== normalizedCount;

      if (!hasChanged) {
        return currentCounts;
      }

      const nextCounts = new Map(currentCounts);

      nextCounts.set(slideId, normalizedCount);

      return nextCounts;
    });
  }

  const containerClassName = [
    "flex",
    "min-h-screen",
    "flex-col",
    "gap-12",
    "bg-white",
    "text-slate-950",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <div className={containerClassName} data-overture-deck="print" {...props}>
      {pages.map((page, index) => (
        <PrintSlidePage
          key={`${page.slide.id}-${page.step}-${index}`}
          slide={page.slide}
          slides={slides}
          slideIds={slideIds}
          step={page.step}
          registerSlideSteps={registerSlideSteps}
        />
      ))}
    </div>
  );

  return content;
}
