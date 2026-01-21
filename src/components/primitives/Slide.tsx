import { type HTMLAttributes, type ReactNode, useEffect } from "react";

import {
  SlideNotesContext,
  type SlideNotesContextValue,
} from "../../core/notes";
import { StepRegistryContext, type StepRegistry } from "../../core/steps";
import { useDeck } from "../../hooks/useDeck";

export type SlideProps = HTMLAttributes<HTMLElement> & {
  id: string;
  children?: ReactNode;
};

export function Slide({ id, children, ...props }: SlideProps) {
  const deck = useDeck();
  const stepCounter = { current: 0 };
  const slideNotesContext: SlideNotesContextValue = {
    slideId: id,
  };

  function allocateStepIndex(): number {
    const nextIndex = stepCounter.current + 1;

    stepCounter.current = nextIndex;

    return nextIndex;
  }

  const stepRegistry: StepRegistry = {
    allocateStepIndex,
  };

  // Register the step count for this slide after each render.
  useEffect(() => {
    deck.registerSlideSteps(id, stepCounter.current);
  });

  const content = (
    <SlideNotesContext.Provider value={slideNotesContext}>
      <StepRegistryContext.Provider value={stepRegistry}>
        <section data-overture-deck="slide" data-slide-id={id} {...props}>
          {children}
        </section>
      </StepRegistryContext.Provider>
    </SlideNotesContext.Provider>
  );

  return content;
}
