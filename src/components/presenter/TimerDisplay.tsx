import { type HTMLAttributes } from "react";

import { usePresenter } from "../../hooks/usePresenter";
import { useTimer } from "../../hooks/useTimer";

type TimerDisplayProps = HTMLAttributes<HTMLDivElement>;

function formatElapsedTime(elapsedMs: number): string {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedMinutes = minutes.toString().padStart(2, "0");
  const paddedSeconds = seconds.toString().padStart(2, "0");

  if (hours > 0) {
    const paddedHours = hours.toString().padStart(2, "0");
    const formattedTime = `${paddedHours}:${paddedMinutes}:${paddedSeconds}`;

    return formattedTime;
  }

  const formattedTime = `${paddedMinutes}:${paddedSeconds}`;

  return formattedTime;
}

export function TimerDisplay({ children, ...props }: TimerDisplayProps) {
  const presenter = usePresenter();
  const timer = useTimer();

  if (!presenter.isPresenter) {
    const content = null;

    return content;
  }

  const elapsedTime = formatElapsedTime(timer.elapsedMs);

  const content = (
    <div data-overture-presenter="timer" {...props}>
      <p aria-live="polite">{elapsedTime}</p>
      {children}
    </div>
  );

  return content;
}
