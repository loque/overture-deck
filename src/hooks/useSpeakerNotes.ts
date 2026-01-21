import { type ReactNode, useContext } from "react";

import { NotesRegistryContext } from "../core/notes";
import { useDeck } from "./useDeck";

type SpeakerNotesApi = {
  readonly kind: "SpeakerNotesApi";
  readonly slideId: string;
  readonly notes: ReactNode | null;
  readonly hasNotes: boolean;
};

export function useSpeakerNotes(): SpeakerNotesApi {
  const deck = useDeck();
  const notesRegistry = useContext(NotesRegistryContext);

  if (!notesRegistry) {
    throw new Error("useSpeakerNotes must be used within a <Deck>.");
  }

  const notes = notesRegistry.getNotes(deck.activeSlideId);
  const hasNotes = notes !== null;

  const api: SpeakerNotesApi = {
    kind: "SpeakerNotesApi",
    slideId: deck.activeSlideId,
    notes,
    hasNotes,
  };

  return api;
}
