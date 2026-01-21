import {
  Children,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  isValidElement,
} from "react";

import { Slide, type SlideProps } from "./Slide";

type DeckProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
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
        "Deck: Slide id is required and must be a non-empty string."
      );
    }

    if (seenIds.has(slideId)) {
      throw new Error(
        `Deck: Duplicate slide id "${slideId}". Slide ids must be unique.`
      );
    }

    seenIds.add(slideId);
    slideRegistry.push({ id: slideId, element: child, index: slideRegistry.length });
  }

  return slideRegistry;
}

export function Deck({ children, ...props }: DeckProps) {
  const slides = collectSlides(children);

  void slides;

  const content = (
    <div data-overture-deck="deck" {...props}>
      {children}
    </div>
  );

  return content;
}
