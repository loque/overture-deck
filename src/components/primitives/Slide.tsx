import { type HTMLAttributes, type ReactNode, useRef } from "react";

import { StepRegistryContext, type StepRegistry } from "../../core/steps";

export type SlideProps = HTMLAttributes<HTMLElement> & {
  id: string;
  children?: ReactNode;
};

export function Slide({ id, children, ...props }: SlideProps) {
  const stepCounter = useRef(0);

  stepCounter.current = 0;

  function allocateStepIndex(): number {
    const nextIndex = stepCounter.current + 1;

    stepCounter.current = nextIndex;

    return nextIndex;
  }

  const stepRegistry: StepRegistry = {
    allocateStepIndex,
  };

  const content = (
    <StepRegistryContext.Provider value={stepRegistry}>
      <section data-overture-deck="slide" data-slide-id={id} {...props}>
        {children}
      </section>
    </StepRegistryContext.Provider>
  );

  return content;
}
