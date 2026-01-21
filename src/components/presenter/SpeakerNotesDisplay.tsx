import { type HTMLAttributes, type ReactNode } from "react";

import { usePresenter } from "../../hooks/usePresenter";
import { useSpeakerNotes } from "../../hooks/useSpeakerNotes";

type SpeakerNotesDisplayProps = HTMLAttributes<HTMLDivElement> & {
  emptyLabel?: ReactNode;
};

export function SpeakerNotesDisplay({
  emptyLabel,
  children,
  ...props
}: SpeakerNotesDisplayProps) {
  const presenter = usePresenter();
  const notes = useSpeakerNotes();

  if (!presenter.isPresenter) {
    const content = null;

    return content;
  }

  const resolvedEmptyLabel = emptyLabel ?? (
    <p aria-live="polite">No speaker notes for this slide.</p>
  );

  if (!notes.hasNotes) {
    const content = (
      <div data-overture-presenter="speaker-notes" {...props}>
        {resolvedEmptyLabel}
        {children}
      </div>
    );

    return content;
  }

  const content = (
    <div data-overture-presenter="speaker-notes" {...props}>
      <div aria-live="polite">{notes.notes}</div>
      {children}
    </div>
  );

  return content;
}
