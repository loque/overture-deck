import { useEffect } from "react";

import { useDeck } from "./useDeck";

type DeckKeyboardNavigationOptions = {
  enabled?: boolean;
};

function isEditableTarget(target: EventTarget | null): boolean {
  const isElement = target instanceof HTMLElement;

  if (!isElement) {
    return false;
  }

  const element = target;
  const tagName = element.tagName.toLowerCase();
  const isFormField =
    tagName === "input" || tagName === "textarea" || tagName === "select";

  if (isFormField) {
    return true;
  }

  const isEditable = element.isContentEditable;

  if (isEditable) {
    return true;
  }

  const editableAncestor = element.closest('[contenteditable="true"]');
  const hasEditableAncestor = editableAncestor !== null;

  return hasEditableAncestor;
}

function shouldHandleNextKey(key: string): boolean {
  const isArrowRight = key === "ArrowRight";
  const isPageDown = key === "PageDown";
  const isSpace = key === " ";
  const isSpacebar = key === "Spacebar" || key === "Space";
  const shouldHandle = isArrowRight || isPageDown || isSpace || isSpacebar;

  return shouldHandle;
}

function shouldHandlePreviousKey(key: string): boolean {
  const isArrowLeft = key === "ArrowLeft";
  const isPageUp = key === "PageUp";
  const shouldHandle = isArrowLeft || isPageUp;

  return shouldHandle;
}

export function useDeckKeyboardNavigation(
  options?: DeckKeyboardNavigationOptions,
): void {
  const deck = useDeck();
  const isEnabled = options?.enabled ?? true;
  const goToNext = deck.goToNext;
  const goToPrevious = deck.goToPrevious;

  // Bind deck navigation to keyboard shortcuts when enabled.
  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.defaultPrevented) {
        return;
      }

      if (isEditableTarget(event.target)) {
        return;
      }

      const key = event.key;
      const shouldHandleNext = shouldHandleNextKey(key);
      const shouldHandlePrevious = shouldHandlePreviousKey(key);

      if (shouldHandleNext) {
        event.preventDefault();
        goToNext();
        return;
      }

      if (shouldHandlePrevious) {
        event.preventDefault();
        goToPrevious();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [goToNext, goToPrevious, isEnabled]);
}
