import { type HTMLAttributes } from "react";

import type { DeckSlide } from "../../core/deck";
import { useDeck } from "../../hooks/useDeck";
import { usePresenter } from "../../hooks/usePresenter";

type CurrentSlideDisplayProps = HTMLAttributes<HTMLDivElement>;

function findSlideById(slides: DeckSlide[], slideId: string): DeckSlide | null {
  for (const slide of slides) {
    if (slide.id === slideId) {
      return slide;
    }
  }

  return null;
}

export function CurrentSlideDisplay({
  children,
  ...props
}: CurrentSlideDisplayProps) {
  const presenter = usePresenter();
  const deck = useDeck();

  if (!presenter.isPresenter) {
    const content = null;

    return content;
  }

  const slide = findSlideById(deck.slides, deck.activeSlideId);
  const slideContent = slide ? slide.element : null;

  const content = (
    <div data-overture-presenter="current-slide" {...props}>
      {slideContent}
      {children}
    </div>
  );

  return content;
}
