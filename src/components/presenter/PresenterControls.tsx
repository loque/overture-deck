import { type HTMLAttributes } from "react";

import { useDeck } from "../../hooks/useDeck";
import { usePresenter } from "../../hooks/usePresenter";
import { useTimer } from "../../hooks/useTimer";

type PresenterControlsProps = HTMLAttributes<HTMLDivElement>;

export function PresenterControls({
  children,
  ...props
}: PresenterControlsProps) {
  const presenter = usePresenter();
  const deck = useDeck();
  const timer = useTimer();

  if (!presenter.isPresenter) {
    const content = null;

    return content;
  }

  const content = (
    <div data-overture-presenter="controls" {...props}>
      <div className="flex gap-2">
        <button type="button" onClick={deck.goToPrevious} aria-label="Previous">
          Prev
        </button>
        <button type="button" onClick={deck.goToNext} aria-label="Next">
          Next
        </button>
        <button type="button" onClick={timer.reset} aria-label="Reset timer">
          Reset
        </button>
      </div>
      {children}
    </div>
  );

  return content;
}
