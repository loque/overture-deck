import { useEffect, useMemo, useState } from "react";

import { getTimerElapsedMs } from "../core/timer";
import { useDeck } from "./useDeck";

type TimerApi = {
  readonly kind: "TimerApi";
  readonly elapsedMs: number;
  readonly isRunning: boolean;
  readonly start: () => void;
  readonly reset: () => void;
};

function createNowTimestamp(): number {
  const now = Date.now();

  return now;
}

export function useTimer(): TimerApi {
  const deck = useDeck();
  const [now, setNow] = useState(createNowTimestamp);

  // Keep the elapsed time fresh while the timer is running.
  useEffect(() => {
    if (!deck.timerState.isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNow(createNowTimestamp());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [deck.timerState.isRunning]);

  const elapsedMs = useMemo(() => {
    const elapsed = getTimerElapsedMs(deck.timerState, now);

    return elapsed;
  }, [deck.timerState, now]);

  function start(): void {
    deck.startTimer();
    setNow(createNowTimestamp());
  }

  function reset(): void {
    deck.resetTimer();
    setNow(createNowTimestamp());
  }

  const api: TimerApi = {
    kind: "TimerApi",
    elapsedMs,
    isRunning: deck.timerState.isRunning,
    start,
    reset,
  };

  return api;
}
