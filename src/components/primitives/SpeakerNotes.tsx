import { type ReactNode } from "react";

type SpeakerNotesProps = {
  children?: ReactNode;
};

export function SpeakerNotes(_props: SpeakerNotesProps) {
  void _props;

  // Speaker notes should never render in audience view.
  // Notes extraction and presenter rendering is implemented in a later PRD.
  return null;
}
