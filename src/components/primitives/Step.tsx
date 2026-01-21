import { type ReactNode, useContext } from "react";

import { StepRegistryContext } from "../../core/steps";
import { useDeck } from "../../hooks/useDeck";

type StepProps = {
  children?: ReactNode;
};

export function Step({ children }: StepProps) {
  const deckState = useDeck();
  const stepRegistry = useContext(StepRegistryContext);

  if (!stepRegistry) {
    throw new Error("Step must be used within a <Slide>.");
  }

  const stepIndex = stepRegistry.allocateStepIndex();
  const shouldRender = deckState.step >= stepIndex;
  const content = shouldRender ? <>{children}</> : null;

  return content;
}
