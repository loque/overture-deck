import { type HTMLAttributes, useEffect, useRef, useState } from "react";

import { useDeck } from "../../hooks/useDeck";
import { cn } from "../../lib/utils";

type FullscreenAvailability = {
  isAvailable: boolean;
  reason: string;
};

type FloatingToolbarProps = HTMLAttributes<HTMLDivElement>;

function getFullscreenAvailability(): FullscreenAvailability {
  if (typeof document === "undefined") {
    const availability: FullscreenAvailability = {
      isAvailable: false,
      reason: "Fullscreen is unavailable in this environment.",
    };

    return availability;
  }

  const root = document.documentElement;
  const canRequest = typeof root?.requestFullscreen === "function";
  const canExit = typeof document.exitFullscreen === "function";
  const isEnabled = document.fullscreenEnabled ?? true;
  const isAvailable = canRequest && canExit && isEnabled;
  const reason = isAvailable
    ? ""
    : "Fullscreen is unavailable in this browser.";
  const availability: FullscreenAvailability = {
    isAvailable,
    reason,
  };

  return availability;
}

function getFullscreenState(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  const isFullscreen = Boolean(document.fullscreenElement);

  return isFullscreen;
}

export function FloatingToolbar({ className, ...props }: FloatingToolbarProps) {
  const deck = useDeck();
  const [fullscreenAvailability] = useState(() => getFullscreenAvailability());
  const isFullscreenAvailable = fullscreenAvailability.isAvailable;
  const [isFullscreenActive, setIsFullscreenActive] = useState(() =>
    getFullscreenState(),
  );
  const warnedRef = useRef(false);
  const toolbarClassName = cn(
    "fixed bottom-6 right-6 z-50",
    "flex items-center gap-2",
    "rounded-lg border border-slate-700",
    "bg-slate-900/80 text-slate-100",
    "p-2 shadow-lg backdrop-blur",
    className,
  );
  const buttonClassName =
    "rounded-md px-3 py-2 text-sm font-medium transition" +
    " hover:bg-slate-800" +
    " focus-visible:outline focus-visible:outline-2" +
    " focus-visible:outline-offset-2 focus-visible:outline-slate-200" +
    " disabled:cursor-not-allowed disabled:opacity-50";
  const fullscreenLabel = isFullscreenActive
    ? "Exit fullscreen"
    : "Enter fullscreen";

  function warnOnce(message: string): void {
    if (warnedRef.current) {
      return;
    }

    console.warn(message);
    warnedRef.current = true;
  }

  async function toggleFullscreen(): Promise<void> {
    if (!isFullscreenAvailable) {
      warnOnce("Fullscreen is unavailable in this browser.");
      return;
    }

    if (typeof document === "undefined") {
      warnOnce("Fullscreen is unavailable in this environment.");
      return;
    }

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        warnOnce("Fullscreen exit failed.");
      }

      return;
    }

    const root = document.documentElement;

    if (!root) {
      warnOnce("Fullscreen is unavailable in this browser.");
      return;
    }

    try {
      await root.requestFullscreen();
    } catch {
      warnOnce("Fullscreen request failed.");
    }
  }

  function handleFullscreenToggle(): void {
    void toggleFullscreen();
  }

  function handlePrevious(): void {
    deck.goToPrevious();
  }

  function handleNext(): void {
    deck.goToNext();
  }

  // Warn once when fullscreen is unavailable.
  useEffect(() => {
    if (!isFullscreenAvailable) {
      warnOnce(fullscreenAvailability.reason);
    }
  }, [fullscreenAvailability.reason, isFullscreenAvailable]);

  // Keep fullscreen state in sync with browser changes.
  useEffect(() => {
    if (!isFullscreenAvailable) {
      return;
    }

    function handleFullscreenChange(): void {
      setIsFullscreenActive(getFullscreenState());
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [isFullscreenAvailable]);

  const content = (
    <div
      data-overture-deck="floating-toolbar"
      role="toolbar"
      aria-label="Deck controls"
      className={toolbarClassName}
      {...props}
    >
      <button
        type="button"
        onClick={handlePrevious}
        className={buttonClassName}
        aria-label="Previous"
      >
        Prev
      </button>
      <button
        type="button"
        onClick={handleNext}
        className={buttonClassName}
        aria-label="Next"
      >
        Next
      </button>
      <button
        type="button"
        onClick={handleFullscreenToggle}
        className={buttonClassName}
        aria-label={fullscreenLabel}
        aria-pressed={isFullscreenActive}
        disabled={!isFullscreenAvailable}
      >
        {fullscreenLabel}
      </button>
    </div>
  );

  return content;
}
