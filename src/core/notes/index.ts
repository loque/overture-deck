import { createContext, type ReactNode } from "react";

export type NotesRegistry = {
  registerNotes: (slideId: string, notes: ReactNode | null) => void;
  getNotes: (slideId: string) => ReactNode | null;
};

export type SlideNotesContextValue = {
  slideId: string;
};

export const NotesRegistryContext = createContext<NotesRegistry | null>(null);
export const SlideNotesContext = createContext<SlideNotesContextValue | null>(
  null,
);
