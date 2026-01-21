export type StepFlatteningMode = "final" | "steps";

function normalizeStepCount(rawCount: number): number {
  const finiteCount = Number.isFinite(rawCount) ? rawCount : 0;
  const integerCount = Math.floor(finiteCount);
  const normalizedCount = Math.max(0, integerCount);

  return normalizedCount;
}

export function parseStepFlatteningMode(
  rawValue: string | null,
): StepFlatteningMode {
  if (rawValue === "steps") {
    const mode: StepFlatteningMode = "steps";

    return mode;
  }

  const fallbackMode: StepFlatteningMode = "final";

  return fallbackMode;
}

export function getFlattenedStepsForSlide(
  stepCount: number,
  mode: StepFlatteningMode,
): number[] {
  const normalizedCount = normalizeStepCount(stepCount);

  if (mode === "final") {
    const finalSteps = [normalizedCount];

    return finalSteps;
  }

  const steps = Array.from(
    { length: normalizedCount + 1 },
    (_, index) => index,
  );

  return steps;
}
