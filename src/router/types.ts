export type DeckMode = "audience" | "presenter";

export type DeckLocation = {
  slideId: string;
  step: number;
  mode: DeckMode;
};

export type DeckRouterNavigateOptions = {
  replace?: boolean;
};

export type DeckRouterAdapter = {
  getLocation: () => DeckLocation;
  navigate: (next: DeckLocation, opts?: DeckRouterNavigateOptions) => void;
  subscribe?: (listener: () => void) => () => void;
};
