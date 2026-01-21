import {
  Children,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  isValidElement,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  DeckContext,
  type DeckDirection,
  type DeckSlide,
  type DeckState,
} from "../../core/deck";
import { NotesRegistryContext, type NotesRegistry } from "../../core/notes";
import {
  createTimerState,
  normalizeTimerState,
  resetTimerState,
  startTimerState,
  type DeckTimerState,
} from "../../core/timer";
import { useBroadcast } from "../../hooks/useBroadcast";
import type {
  DeckLocation,
  DeckMode,
  DeckRouterAdapter,
  DeckRouterNavigateOptions,
} from "../../router/types";
import { Slide, type SlideProps } from "./Slide";

type DeckProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
  router?: DeckRouterAdapter;
  overlays?: ReactNode;
};

type SlideStepCounts = Map<string, number>;
type SlideNotes = Map<string, ReactNode | null>;
type SlideResolution = {
  activeSlideId: string;
  isFallback: boolean;
};
type StepResolution = {
  step: number;
  isClamped: boolean;
};

function DeckBroadcast() {
  useBroadcast();

  return null;
}

function isSlideElement(child: ReactNode): child is ReactElement<SlideProps> {
  const isSlide = isValidElement(child) && child.type === Slide;

  return isSlide;
}

function collectSlides(children: ReactNode): DeckSlide[] {
  const slideRegistry: DeckSlide[] = [];
  const seenIds = new Set<string>();
  const childArray = Children.toArray(children);

  for (const child of childArray) {
    if (!isSlideElement(child)) {
      continue;
    }

    const slideId = child.props.id;
    const isValidId = typeof slideId === "string" && slideId.trim().length > 0;

    if (!isValidId) {
      throw new Error(
        "Deck: Slide id is required and must be a non-empty string.",
      );
    }

    if (seenIds.has(slideId)) {
      throw new Error(
        `Deck: Duplicate slide id "${slideId}". Slide ids must be unique.`,
      );
    }

    seenIds.add(slideId);
    const slideIndex = slideRegistry.length;

    slideRegistry.push({ id: slideId, element: child, index: slideIndex });
  }

  return slideRegistry;
}

function getDefaultLocation(): DeckLocation {
  const location: DeckLocation = {
    slideId: "",
    step: 0,
    mode: "audience",
  };

  return location;
}

function resolveLocation(router?: DeckRouterAdapter): DeckLocation {
  if (!router) {
    const defaultLocation = getDefaultLocation();

    return defaultLocation;
  }

  const location = router.getLocation();

  return location;
}

function getNextNotesVersion(previous: number): number {
  const nextVersion = previous + 1;

  return nextVersion;
}

function getSlideIds(slides: DeckSlide[]): string[] {
  const slideIds: string[] = [];

  for (const slide of slides) {
    slideIds.push(slide.id);
  }

  return slideIds;
}

function getFallbackSlideId(slides: DeckSlide[]): string {
  if (slides.length === 0) {
    return "";
  }

  const firstSlideId = slides[0].id;

  return firstSlideId;
}

function resolveActiveSlideId(
  requestedSlideId: string,
  slides: DeckSlide[],
): SlideResolution {
  if (requestedSlideId.length === 0) {
    const fallbackSlideId = getFallbackSlideId(slides);
    const resolution: SlideResolution = {
      activeSlideId: fallbackSlideId,
      isFallback: false,
    };

    return resolution;
  }

  for (const slide of slides) {
    if (slide.id === requestedSlideId) {
      const resolution: SlideResolution = {
        activeSlideId: requestedSlideId,
        isFallback: false,
      };

      return resolution;
    }
  }

  const fallbackSlideId = getFallbackSlideId(slides);
  const resolution: SlideResolution = {
    activeSlideId: fallbackSlideId,
    isFallback: true,
  };

  return resolution;
}

function resolveActiveSlideIndex(
  activeSlideId: string,
  slides: DeckSlide[],
): number {
  let slideIndex = 0;

  for (const slide of slides) {
    if (slide.id === activeSlideId) {
      return slideIndex;
    }

    slideIndex += 1;
  }

  return -1;
}

function getSlideIndexById(slideIds: string[], slideId: string): number {
  let slideIndex = 0;

  for (const id of slideIds) {
    if (id === slideId) {
      return slideIndex;
    }

    slideIndex += 1;
  }

  return -1;
}

function normalizeStepCount(rawCount: number): number {
  const finiteCount = Number.isFinite(rawCount) ? rawCount : 0;
  const integerCount = Math.floor(finiteCount);
  const normalizedCount = Math.max(0, integerCount);

  return normalizedCount;
}

function normalizeStepIndex(rawStep: number): number {
  const finiteStep = Number.isFinite(rawStep) ? rawStep : 0;
  const integerStep = Math.floor(finiteStep);
  const normalizedStep = Math.max(0, integerStep);

  return normalizedStep;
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

function resolveStepForSlide(
  requestedStep: number,
  slideId: string,
  stepCounts: SlideStepCounts,
): StepResolution {
  const normalizedStep = normalizeStepIndex(requestedStep);
  const storedCount = stepCounts.get(slideId);
  const hasStoredCount = typeof storedCount === "number";

  if (!hasStoredCount) {
    const resolution: StepResolution = {
      step: normalizedStep,
      isClamped: false,
    };

    return resolution;
  }

  const maxStepIndex = normalizeStepCount(storedCount);
  const shouldClamp = normalizedStep > maxStepIndex;
  const resolvedStep = shouldClamp ? maxStepIndex : normalizedStep;
  const resolution: StepResolution = {
    step: resolvedStep,
    isClamped: shouldClamp,
  };

  return resolution;
}

function getDefaultDirection(): DeckDirection {
  const defaultDirection: DeckDirection = "forward";

  return defaultDirection;
}

function getCurrentLocation(
  activeSlideId: string,
  step: number,
  mode: DeckLocation["mode"],
): DeckLocation {
  const location: DeckLocation = {
    slideId: activeSlideId,
    step,
    mode,
  };

  return location;
}

function resolveNavigationDirection(
  current: DeckLocation,
  next: DeckLocation,
  slideIds: string[],
  fallbackDirection: DeckDirection,
): DeckDirection {
  const currentIndex = getSlideIndexById(slideIds, current.slideId);
  const nextIndex = getSlideIndexById(slideIds, next.slideId);

  if (currentIndex === -1 || nextIndex === -1) {
    return fallbackDirection;
  }

  if (nextIndex > currentIndex) {
    return "forward";
  }

  if (nextIndex < currentIndex) {
    return "backward";
  }

  if (next.step > current.step) {
    return "forward";
  }

  if (next.step < current.step) {
    return "backward";
  }

  return fallbackDirection;
}

function shouldStartTimerForMode(mode: DeckMode): boolean {
  return mode === "presenter";
}

function locationsMatch(a: DeckLocation, b: DeckLocation): boolean {
  const isMatch =
    a.slideId === b.slideId && a.step === b.step && a.mode === b.mode;

  return isMatch;
}

function getNextLocation(
  currentLocation: DeckLocation,
  slideIds: string[],
  activeSlideIndex: number,
  stepCounts: SlideStepCounts,
): DeckLocation {
  const maxStepIndex = getSlideStepCount(stepCounts, currentLocation.slideId);
  const canAdvanceStep = currentLocation.step < maxStepIndex;

  if (canAdvanceStep) {
    const nextLocation: DeckLocation = {
      slideId: currentLocation.slideId,
      step: currentLocation.step + 1,
      mode: currentLocation.mode,
    };

    return nextLocation;
  }

  const hasNextSlide = activeSlideIndex + 1 < slideIds.length;

  if (hasNextSlide) {
    const nextSlideId = slideIds[activeSlideIndex + 1] ?? "";
    const nextLocation: DeckLocation = {
      slideId: nextSlideId,
      step: 0,
      mode: currentLocation.mode,
    };

    return nextLocation;
  }

  const fallbackLocation = currentLocation;

  return fallbackLocation;
}

function getPreviousLocation(
  currentLocation: DeckLocation,
  slideIds: string[],
  activeSlideIndex: number,
  stepCounts: SlideStepCounts,
): DeckLocation {
  const canGoBackStep = currentLocation.step > 0;

  if (canGoBackStep) {
    const previousLocation: DeckLocation = {
      slideId: currentLocation.slideId,
      step: currentLocation.step - 1,
      mode: currentLocation.mode,
    };

    return previousLocation;
  }

  const hasPreviousSlide = activeSlideIndex - 1 >= 0;

  if (hasPreviousSlide) {
    const previousSlideId = slideIds[activeSlideIndex - 1] ?? "";
    const previousSlideSteps = getSlideStepCount(stepCounts, previousSlideId);
    const previousLocation: DeckLocation = {
      slideId: previousSlideId,
      step: previousSlideSteps,
      mode: currentLocation.mode,
    };

    return previousLocation;
  }

  const fallbackLocation = currentLocation;

  return fallbackLocation;
}

export function Deck({ children, router, overlays, ...props }: DeckProps) {
  const slides = collectSlides(children);
  const rawLocation = resolveLocation(router);
  const slideIds = getSlideIds(slides);
  const slideResolution = resolveActiveSlideId(rawLocation.slideId, slides);
  const activeSlideId = slideResolution.activeSlideId;
  const activeSlideIndex = resolveActiveSlideIndex(activeSlideId, slides);
  const activeSlide =
    activeSlideIndex >= 0 ? slides[activeSlideIndex].element : null;
  const [stepCounts, setStepCounts] = useState<SlideStepCounts>(
    () => new Map(),
  );
  const warnedSlideIdsRef = useRef<Set<string>>(new Set());
  const notesRef = useRef<SlideNotes>(new Map());
  const [, setNotesVersion] = useState(0);
  const [direction, setDirection] = useState<DeckDirection>(
    getDefaultDirection(),
  );
  const [timerState, setTimerState] = useState(createTimerState);
  const stepResolution = resolveStepForSlide(
    rawLocation.step,
    activeSlideId,
    stepCounts,
  );
  const normalizedLocation = getCurrentLocation(
    activeSlideId,
    stepResolution.step,
    rawLocation.mode,
  );
  const normalizedSlideId = normalizedLocation.slideId;
  const normalizedStep = normalizedLocation.step;
  const normalizedMode = normalizedLocation.mode;
  const shouldWarnUnknownSlide =
    slideResolution.isFallback && rawLocation.slideId.length > 0;
  const shouldNormalizeStep = rawLocation.step !== stepResolution.step;
  const shouldNormalizeLocation = shouldWarnUnknownSlide || shouldNormalizeStep;

  // Normalize unknown slide ids and out-of-range steps back into the URL.
  useEffect(() => {
    if (!router) {
      return;
    }

    if (shouldWarnUnknownSlide) {
      const hasWarned = warnedSlideIdsRef.current.has(rawLocation.slideId);

      if (!hasWarned) {
        console.warn(
          `Deck: Unknown slide id "${rawLocation.slideId}". Redirecting to the first slide.`,
        );
        warnedSlideIdsRef.current.add(rawLocation.slideId);
      }
    }

    if (!shouldNormalizeLocation) {
      return;
    }

    const normalizedTarget = getCurrentLocation(
      normalizedSlideId,
      normalizedStep,
      normalizedMode,
    );

    router.navigate(normalizedTarget, { replace: true });
  }, [
    router,
    rawLocation.slideId,
    shouldNormalizeLocation,
    shouldWarnUnknownSlide,
    normalizedMode,
    normalizedSlideId,
    normalizedStep,
  ]);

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

  function startTimer(): void {
    setTimerState((currentState) => {
      const nextState = startTimerState(currentState, Date.now());

      return nextState;
    });
  }

  function resetTimer(): void {
    const resetState = resetTimerState();

    setTimerState(resetState);
  }

  function syncTimerState(nextState: DeckTimerState): void {
    const normalizedState = normalizeTimerState(nextState);

    setTimerState(normalizedState);
  }

  function startTimerIfNeeded(mode: DeckMode): void {
    if (!shouldStartTimerForMode(mode)) {
      return;
    }

    startTimer();
  }

  function registerSlideNotes(slideId: string, notes: ReactNode | null): void {
    notesRef.current.set(slideId, notes);
    setNotesVersion(getNextNotesVersion);
  }

  function getSlideNotes(slideId: string): ReactNode | null {
    const storedNotes = notesRef.current.get(slideId);
    const hasNotes = storedNotes !== undefined;
    const resolvedNotes = hasNotes ? storedNotes : null;

    return resolvedNotes;
  }

  function goToNext(): void {
    if (!router) {
      return;
    }

    const currentLocation = getCurrentLocation(
      activeSlideId,
      normalizedStep,
      normalizedMode,
    );
    const nextLocation = getNextLocation(
      currentLocation,
      slideIds,
      activeSlideIndex,
      stepCounts,
    );
    const shouldNavigate = !locationsMatch(currentLocation, nextLocation);

    if (!shouldNavigate) {
      return;
    }

    startTimerIfNeeded(currentLocation.mode);
    setDirection("forward");
    router.navigate(nextLocation);
  }

  function goToPrevious(): void {
    if (!router) {
      return;
    }

    const currentLocation = getCurrentLocation(
      activeSlideId,
      normalizedStep,
      normalizedMode,
    );
    const previousLocation = getPreviousLocation(
      currentLocation,
      slideIds,
      activeSlideIndex,
      stepCounts,
    );
    const shouldNavigate = !locationsMatch(currentLocation, previousLocation);

    if (!shouldNavigate) {
      return;
    }

    startTimerIfNeeded(currentLocation.mode);
    setDirection("backward");
    router.navigate(previousLocation);
  }

  function navigateTo(
    targetLocation: DeckLocation,
    opts?: DeckRouterNavigateOptions,
  ): void {
    if (!router) {
      return;
    }

    const currentLocation = getCurrentLocation(
      activeSlideId,
      normalizedStep,
      normalizedMode,
    );
    const shouldNavigate = !locationsMatch(currentLocation, targetLocation);

    if (!shouldNavigate) {
      return;
    }

    startTimerIfNeeded(targetLocation.mode);
    const nextDirection = resolveNavigationDirection(
      currentLocation,
      targetLocation,
      slideIds,
      direction,
    );

    setDirection(nextDirection);
    router.navigate(targetLocation, opts);
  }

  const deckState: DeckState = {
    slides,
    slideIds,
    activeSlideId,
    activeSlideIndex,
    step: normalizedStep,
    mode: normalizedMode,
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

  const notesRegistry: NotesRegistry = {
    registerNotes: registerSlideNotes,
    getNotes: getSlideNotes,
  };

  const content = (
    <NotesRegistryContext.Provider value={notesRegistry}>
      <DeckContext.Provider value={deckState}>
        <DeckBroadcast />
        <div data-overture-deck="deck" {...props}>
          {activeSlide}
          {overlays}
        </div>
      </DeckContext.Provider>
    </NotesRegistryContext.Provider>
  );

  return content;
}
