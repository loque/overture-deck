import { Route, Routes } from "react-router-dom";

import { Deck } from "./components/primitives/Deck";
import { Slide } from "./components/primitives/Slide";
import { SpeakerNotes } from "./components/primitives/SpeakerNotes";
import { Step } from "./components/primitives/Step";
import { Button } from "@/components/ui/button";
import { CurrentSlideDisplay } from "./components/presenter/CurrentSlideDisplay";
import { NextSlideDisplay } from "./components/presenter/NextSlideDisplay";
import { PresenterControls } from "./components/presenter/PresenterControls";
import { SpeakerNotesDisplay } from "./components/presenter/SpeakerNotesDisplay";
import { TimerDisplay } from "./components/presenter/TimerDisplay";
import { usePresenter } from "./hooks/usePresenter";
import { useReactRouterAdapter } from "./router/react-router";

function PresenterOverlay() {
  const presenter = usePresenter();

  if (!presenter.isPresenter) {
    const content = null;

    return content;
  }

  const content = (
    <aside aria-live="polite" className="flex gap-6">
      <section className="flex flex-col gap-2">
        <h2>Current</h2>
        <CurrentSlideDisplay className="border" />
      </section>
      <section className="flex flex-col gap-2">
        <h2>Next</h2>
        <NextSlideDisplay className="border" />
      </section>
      <section className="flex flex-col gap-2">
        <h2>Notes</h2>
        <SpeakerNotesDisplay className="border" />
      </section>
      <section className="flex flex-col gap-2">
        <h2>Timer</h2>
        <TimerDisplay className="border" />
        <PresenterControls />
      </section>
    </aside>
  );

  return content;
}

function DeckRoute() {
  const router = useReactRouterAdapter();

  const presenterOverlay = <PresenterOverlay />;
  const content = (
    <Deck router={router} className="min-h-screen" overlays={presenterOverlay}>
      <Slide id="intro">
        <div>
          <h1>Overture Deck</h1>
          <p>Welcome to the intro slide.</p>
          <Button type="button">Primary action</Button>
          <SpeakerNotes>
            <p>Welcome everyone. Quick overview of what Overture solves.</p>
          </SpeakerNotes>
        </div>
      </Slide>
      <Slide id="architecture">
        <div>
          <h1>Architecture</h1>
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
