export type DeckTimerState = {
  isRunning: boolean;
  startedAt: number | null;
  elapsedMs: number;
};

function normalizeDuration(value: number): number {
  const finiteValue = Number.isFinite(value) ? value : 0;
  const integerValue = Math.floor(finiteValue);
  const normalizedValue = Math.max(0, integerValue);

  return normalizedValue;
}

function normalizeTimestamp(value: number): number {
  const finiteValue = Number.isFinite(value) ? value : 0;
  const integerValue = Math.floor(finiteValue);

  return integerValue;
}

export function createTimerState(): DeckTimerState {
  const state: DeckTimerState = {
    isRunning: false,
    startedAt: null,
    elapsedMs: 0,
  };

  return state;
}

export function normalizeTimerState(state: DeckTimerState): DeckTimerState {
  const elapsedMs = normalizeDuration(state.elapsedMs);

  if (!state.isRunning) {
    const normalizedState: DeckTimerState = {
      isRunning: false,
      startedAt: null,
      elapsedMs,
    };

    return normalizedState;
  }

  const startedAtValue = state.startedAt;
  const hasStartedAt =
    typeof startedAtValue === "number" && Number.isFinite(startedAtValue);

  if (!hasStartedAt) {
    const normalizedState: DeckTimerState = {
      isRunning: false,
      startedAt: null,
      elapsedMs,
    };

    return normalizedState;
  }

  const startedAt = normalizeTimestamp(startedAtValue);
  const normalizedState: DeckTimerState = {
    isRunning: true,
    startedAt,
    elapsedMs,
  };

  return normalizedState;
}

export function startTimerState(
  state: DeckTimerState,
  now: number,
): DeckTimerState {
  if (state.isRunning) {
    return state;
  }

  const normalizedState = normalizeTimerState(state);
  const startedAt = normalizeTimestamp(now);
  const nextState: DeckTimerState = {
    isRunning: true,
    startedAt,
    elapsedMs: normalizedState.elapsedMs,
  };

  return nextState;
}

export function resetTimerState(): DeckTimerState {
  const resetState = createTimerState();

  return resetState;
}

export function getTimerElapsedMs(state: DeckTimerState, now: number): number {
  const normalizedState = normalizeTimerState(state);

  if (!normalizedState.isRunning || normalizedState.startedAt === null) {
    return normalizedState.elapsedMs;
  }

  const normalizedNow = normalizeTimestamp(now);
  const runningElapsed = Math.max(0, normalizedNow - normalizedState.startedAt);
  const elapsedMs = normalizedState.elapsedMs + runningElapsed;

  return elapsedMs;
}
