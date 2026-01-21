import { useContext } from "react";

import { DeckContext, type DeckState } from "../core/deck";

type DeckApi = DeckState;

export function useDeck(): DeckApi {
  const deckState = useContext(DeckContext);

  if (!deckState) {
    throw new Error("useDeck must be used within a <Deck>.");
  }

  const api = deckState;

  return api;
}
