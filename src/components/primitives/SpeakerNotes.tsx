import { type ReactNode, useContext, useEffect } from "react";

import { NotesRegistryContext, SlideNotesContext } from "../../core/notes";

type SpeakerNotesProps = {
  children?: ReactNode;
};

export function SpeakerNotes({ children }: SpeakerNotesProps) {
  const notesRegistry = useContext(NotesRegistryContext);

  if (!notesRegistry) {
    throw new Error("SpeakerNotes must be used within a <Deck>.");
  }

  const slideNotes = useContext(SlideNotesContext);

  if (!slideNotes) {
    throw new Error("SpeakerNotes must be used within a <Slide>.");
  }

  const slideId = slideNotes.slideId;

  // Keep the notes registry aligned with the latest slide notes content.
  useEffect(() => {
    notesRegistry.registerNotes(slideId, children ?? null);
  }, [notesRegistry, slideId, children]);

  // Speaker notes should never render in audience view.
  return null;
}
