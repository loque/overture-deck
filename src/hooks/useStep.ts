import { useContext } from "react";

import { StepRegistryContext, type StepRegistry } from "../core/steps";
import { useDeck } from "./useDeck";

type StepApi = {
  readonly kind: "StepApi";
  readonly count: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly currentStep: number;
  readonly isActive: (localStepIndex?: number) => boolean;
};

function normalizeStepCount(stepCount: number | undefined): number {
  const rawCount = typeof stepCount === "number" ? stepCount : 1;
  const finiteCount = Number.isFinite(rawCount) ? rawCount : 1;
  const integerCount = Math.floor(finiteCount);
  const normalizedCount = Math.max(1, integerCount);

  return normalizedCount;
}

function normalizeLocalIndex(
  localIndex: number | undefined,
  count: number,
): number {
  const rawIndex = typeof localIndex === "number" ? localIndex : 0;
  const finiteIndex = Number.isFinite(rawIndex) ? rawIndex : 0;
  const integerIndex = Math.floor(finiteIndex);
  const clampedMin = Math.max(0, integerIndex);
  const maxIndex = Math.max(0, count - 1);
  const normalizedIndex = Math.min(clampedMin, maxIndex);

  return normalizedIndex;
}

function allocateStepRange(
  stepRegistry: StepRegistry,
  count: number,
): number[] {
  const stepSlots = Array.from({ length: count });
  const stepIndices = stepSlots.map(() => stepRegistry.allocateStepIndex());

  return stepIndices;
}

export function useStep(count?: number): StepApi {
  const deckState = useDeck();
  const stepRegistry = useContext(StepRegistryContext);

  if (!stepRegistry) {
    throw new Error("useStep must be used within a <Slide>.");
  }

  const normalizedCount = normalizeStepCount(count);
  const stepIndices = allocateStepRange(stepRegistry, normalizedCount);
  const startIndex = stepIndices[0] ?? 0;
  const endIndex = stepIndices[stepIndices.length - 1] ?? startIndex;
  const currentStep = deckState.step;

  function isActive(localStepIndex?: number): boolean {
    const normalizedIndex = normalizeLocalIndex(
      localStepIndex,
      normalizedCount,
    );
    const targetIndex = startIndex + normalizedIndex;
    const isStepActive = currentStep >= targetIndex;

    return isStepActive;
  }

  const api: StepApi = {
    kind: "StepApi",
    count: normalizedCount,
    startIndex,
    endIndex,
    currentStep,
    isActive,
  };

  return api;
}
