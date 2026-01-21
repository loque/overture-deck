import {
  Children,
  type ReactElement,
  type ReactNode,
  isValidElement,
} from "react";

import type { DeckSlide } from "../../core/deck";
import { Slide, type SlideProps } from "./Slide";

function isSlideElement(child: ReactNode): child is ReactElement<SlideProps> {
  const isSlide = isValidElement(child) && child.type === Slide;

  return isSlide;
}

export function collectDeckSlides(children: ReactNode): DeckSlide[] {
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
