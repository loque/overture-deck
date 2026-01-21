import { createContext } from "react";

export type StepRegistry = {
  allocateStepIndex: () => number;
};

export const StepRegistryContext = createContext<StepRegistry | null>(null);
