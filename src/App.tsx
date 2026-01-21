import { Route, Routes } from "react-router-dom";

import { Deck } from "./components/primitives/Deck";
import { Slide } from "./components/primitives/Slide";
import { SpeakerNotes } from "./components/primitives/SpeakerNotes";
import { Step } from "./components/primitives/Step";
import { usePresenter } from "./hooks/usePresenter";
import { useSpeakerNotes } from "./hooks/useSpeakerNotes";
import { useReactRouterAdapter } from "./router/react-router";

function PresenterModeBadge() {
  const presenter = usePresenter();

  if (!presenter.isPresenter) {
    return null;
  }

  const content = (
    <p aria-live="polite">
      Presenter mode active. Audience view hides this message.
    </p>
  );

  return content;
}

function PresenterNotesPanel() {
  const presenter = usePresenter();
  const notes = useSpeakerNotes();

  if (!presenter.isPresenter) {
    return null;
  }

  if (!notes.hasNotes) {
    const emptyContent = (
      <p aria-live="polite">No speaker notes for this slide.</p>
    );

    return emptyContent;
  }

  const content = (
    <div aria-live="polite">
      <h2>Speaker notes</h2>
      <div>{notes.notes}</div>
    </div>
  );

  return content;
}

function DeckRoute() {
  const router = useReactRouterAdapter();

  const content = (
    <Deck router={router} className="min-h-screen">
      <Slide id="intro">
        <div>
          <h1>Overture Deck</h1>
          <PresenterModeBadge />
          <PresenterNotesPanel />
          <p>Welcome to the intro slide.</p>
          <SpeakerNotes>
            <p>Welcome everyone. Quick overview of what Overture solves.</p>
          </SpeakerNotes>
        </div>
      </Slide>
      <Slide id="architecture">
        <div>
          <h1>Architecture</h1>
          <PresenterModeBadge />
          <PresenterNotesPanel />
          <p>Headless engine, composable UI, predictable state.</p>
          <Step>
            <p>Step 1: derive deck state from the URL.</p>
          </Step>
          <Step>
            <p>Step 2: render declarative steps by index.</p>
          </Step>
          <SpeakerNotes>
            <p>Emphasize adapter boundary and core invariants.</p>
          </SpeakerNotes>
        </div>
      </Slide>
      <Slide id="next-steps">
        <div>
          <h1>Next steps</h1>
          <PresenterModeBadge />
          <PresenterNotesPanel />
          <p>Wire navigation + steps for the MVP workflow.</p>
          <SpeakerNotes>
            <p>Highlight remaining PRDs and invite feedback.</p>
          </SpeakerNotes>
        </div>
      </Slide>
    </Deck>
  );

  return content;
}

export function App() {
  const content = (
    <Routes>
      <Route path="/" element={<DeckRoute />} />
      <Route path="/:slideId" element={<DeckRoute />} />
    </Routes>
  );

  return content;
}
