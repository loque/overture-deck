import {
  Children,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  isValidElement,
} from "react";

import { DeckContext, type DeckState } from "../../core/deck";
import type { DeckLocation, DeckRouterAdapter } from "../../router/types";
import { Slide, type SlideProps } from "./Slide";

type DeckProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
  router?: DeckRouterAdapter;
};

type SlideRegistration = {
  id: string;
  element: ReactElement;
  index: number;
};

function isSlideElement(child: ReactNode): child is ReactElement<SlideProps> {
  const isSlide = isValidElement(child) && child.type === Slide;

  return isSlide;
}

function collectSlides(children: ReactNode): SlideRegistration[] {
  const slideRegistry: SlideRegistration[] = [];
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

function getSlideIds(slides: SlideRegistration[]): string[] {
  const slideIds: string[] = [];

  for (const slide of slides) {
    slideIds.push(slide.id);
  }

  return slideIds;
}

function getFallbackSlideId(slides: SlideRegistration[]): string {
  if (slides.length === 0) {
    return "";
  }

  const firstSlideId = slides[0].id;

  return firstSlideId;
}

function resolveActiveSlideId(
  requestedSlideId: string,
  slides: SlideRegistration[],
): string {
  if (requestedSlideId.length === 0) {
    const fallbackSlideId = getFallbackSlideId(slides);

    return fallbackSlideId;
  }

  for (const slide of slides) {
    if (slide.id === requestedSlideId) {
      return requestedSlideId;
    }
  }

  const fallbackSlideId = getFallbackSlideId(slides);

  return fallbackSlideId;
}

function resolveActiveSlideIndex(
  activeSlideId: string,
  slides: SlideRegistration[],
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

export function Deck({ children, router, ...props }: DeckProps) {
  const slides = collectSlides(children);
  const location = resolveLocation(router);
  const slideIds = getSlideIds(slides);
  const activeSlideId = resolveActiveSlideId(location.slideId, slides);
  const activeSlideIndex = resolveActiveSlideIndex(activeSlideId, slides);
  const activeSlide =
    activeSlideIndex >= 0 ? slides[activeSlideIndex].element : null;

  const deckState: DeckState = {
    slideIds,
    activeSlideId,
    activeSlideIndex,
    step: location.step,
    mode: location.mode,
  };

  const content = (
    <DeckContext.Provider value={deckState}>
      <div data-overture-deck="deck" {...props}>
        {activeSlide}
      </div>
    </DeckContext.Provider>
  );

  return content;
}
