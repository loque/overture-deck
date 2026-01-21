import { type HTMLAttributes, type ReactNode, useEffect } from "react";

import { StepRegistryContext, type StepRegistry } from "../../core/steps";
import { useDeck } from "../../hooks/useDeck";

export type SlideProps = HTMLAttributes<HTMLElement> & {
  id: string;
  children?: ReactNode;
};

export function Slide({ id, children, ...props }: SlideProps) {
  const deck = useDeck();
  const stepCounter = { current: 0 };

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
    <StepRegistryContext.Provider value={stepRegistry}>
      <section data-overture-deck="slide" data-slide-id={id} {...props}>
        {children}
      </section>
    </StepRegistryContext.Provider>
  );

  return content;
}
