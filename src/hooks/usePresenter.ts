import type { DeckMode } from "../router/types";
import { useDeck } from "./useDeck";

type PresenterApi = {
  readonly kind: "PresenterApi";
  readonly mode: DeckMode;
  readonly isPresenter: boolean;
  readonly isAudience: boolean;
};

export function usePresenter(): PresenterApi {
  const deck = useDeck();
  const isPresenter = deck.mode === "presenter";
  const isAudience = !isPresenter;

  const api: PresenterApi = {
    kind: "PresenterApi",
    mode: deck.mode,
    isPresenter,
    isAudience,
  };

  return api;
}
