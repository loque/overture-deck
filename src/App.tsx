import { type ReactNode } from "react";
import { Route, Routes } from "react-router-dom";

import { Deck } from "./components/primitives/Deck";
import { Slide } from "./components/primitives/Slide";
import { SpeakerNotes } from "./components/primitives/SpeakerNotes";
import { Step } from "./components/primitives/Step";
import { Button } from "@/components/ui/button";
import { DeckFrame } from "./components/theme-default/DeckFrame";
import { FloatingToolbar } from "./components/theme-default/FloatingToolbar";
import { PresenterLayout } from "./components/theme-default/PresenterLayout";
import { SlideFrame } from "./components/theme-default/SlideFrame";
import { useDeckKeyboardNavigation } from "./hooks/useDeckKeyboardNavigation";
import { usePresenter } from "./hooks/usePresenter";
import { PrintRoute } from "./print/PrintRoute";
import { useReactRouterAdapter } from "./router/react-router";

function getDeckSlides(): ReactNode {
  const slides = (
    <>
      <Slide id="intro">
        <SlideFrame>
          <h1>Overture Deck</h1>
          <p>Welcome to the intro slide.</p>
          <Button type="button">Primary action</Button>
          <SpeakerNotes>
            <p>Welcome everyone. Quick overview of what Overture solves.</p>
          </SpeakerNotes>
        </SlideFrame>
      </Slide>
      <Slide id="architecture">
        <SlideFrame>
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
        </SlideFrame>
      </Slide>
      <Slide id="next-steps">
        <SlideFrame>
          <h1>Next steps</h1>
          <p>Wire navigation + steps for the MVP workflow.</p>
          <SpeakerNotes>
            <p>Highlight remaining PRDs and invite feedback.</p>
          </SpeakerNotes>
        </SlideFrame>
      </Slide>
    </>
  );

  return slides;
}

function PresenterOverlay() {
  const presenter = usePresenter();

  if (!presenter.isPresenter) {
    const content = null;

    return content;
  }

  const content = (
    <aside aria-live="polite" className="flex w-full">
      <PresenterLayout />
    </aside>
  );

  return content;
}

function DeckControlsOverlay() {
  useDeckKeyboardNavigation({ enabled: true });

  const content = <FloatingToolbar />;

  return content;
}

function DeckRoute() {
  const router = useReactRouterAdapter();
  const slides = getDeckSlides();

  const presenterOverlay = <PresenterOverlay />;
  const controlsOverlay = <DeckControlsOverlay />;
  const overlays = (
    <>
      {controlsOverlay}
      {presenterOverlay}
    </>
  );
  const content = (
    <DeckFrame className="bg-slate-950 text-slate-50">
      <Deck router={router} className="min-h-screen" overlays={overlays}>
        {slides}
      </Deck>
    </DeckFrame>
  );

  return content;
}

function PrintDeckRoute() {
  const slides = getDeckSlides();
  const content = <PrintRoute>{slides}</PrintRoute>;

  return content;
}

export function App() {
  const content = (
    <Routes>
      <Route path="/print" element={<PrintDeckRoute />} />
      <Route path="/" element={<DeckRoute />} />
      <Route path="/:slideId" element={<DeckRoute />} />
    </Routes>
  );

  return content;
}
