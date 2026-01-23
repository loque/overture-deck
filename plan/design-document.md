# Overture Deck: Design Document

## Overview

1. A headless presentation engine for React.
2. A theming system that works with Tailwind CSS and shadcn-ui conventions.

Developers import it into any React project and compose slides using React
components.

The engine is responsible for the deck runtime: slide sequencing, navigation,
step progression, presenter and audience modes, and cross-tab synchronization
without requiring a server.

Slides are fully customizable. Overture does not require a specific slide layout
or presenter screen design. Apps can use built-in themes, override parts of
them, or write themes from scratch.

## Goals

1. Work as a drop-in library for React projects with TypeScript
2. Support authoring slides as React components styled with Tailwind CSS and
   shadcn-ui conventions
3. Provide built-in themes and allow theme overrides and fully custom themes
4. Keep slide visuals fully customizable without requiring a specific slide
   layout system
5. Support presenter and audience modes with synchronization that does not
   require a server
6. Provide a deck runtime with predictable navigation and step progression

## Technical stack

1. Core: React 19+
2. Routing: React Router DOM v7 (default adapter)
3. Language: TypeScript v5+
4. Styling: Tailwind CSS v4 + shadcn/ui
5. State sync: BroadcastChannel API (native browser API)
6. Animation: Framer Motion v12+
7. Turborepo: monorepo management and build system v2+

## Overture Engine

### Capabilities

1. Register slides from React composition
2. Define a stable slide order and identify slides by id
3. Support audience mode and presenter mode:
   1. Both modes render the same slide content for the active slide.
   2. Presenter mode can expose presenter-only data for UI composition (for
      example: speaker notes, next slide preview, timer).
   3. Audience mode does not expose or render presenter-only data.
   4. Presenter mode can drive navigation.
   5. Audience mode can follow presenter navigation when a presenter is present.
4. Navigate to next/previous slide
5. Support steps within a slide
6. Advance to the next step, then move to the next slide when steps are
   exhausted
7. Go back to the previous step, then move to the previous slide when stepping
   past the start
8. Deep link to a specific slide and step
9. Restore the same slide and step on page reload
10. Keep multiple tabs in sync without requiring a server
11. Expose enough state for apps to build their own UI (current mode, slide id,
    step, total steps, navigation availability)

### Deck, Slides, Slide

`Deck`, `Slides`, and `Slide` define the authoring surface. The runtime logic is
owned by `useDeck`. The `Deck` component is a thin provider wrapper around that
hook.

#### Deck state

1. Slide registry
   1. Slide registration entry: `{ id, component }`
      1. `id` is a stable identifier used for navigation and deep links.
      2. `component` renders the slide content.
   2. Registry representation
      1. Ordered list of slide entries, derived from `<Slides>` / `<Slide>`.
      2. Lookup by `id` for navigation.

2. Active slide
   1. `activeSlideId`
   2. `activeSlide` (resolved from the registry)

3. Router adapter
   1. Read route state: `getRouteState()`
      1. Returns `{ mode, slideId, step }`.
      2. `useDeck` resolves `slideId` into the active slide.
      3. Keeps parsing rules (path segments vs query params, defaults, coercion
         like step → number) inside the adapter, not in the engine.
   2. Navigate: `navigate(next, opts?)`
      1. Deck needs to be able to change the URL when the user calls “next”,
         “prev”, “goToSlide”, “setStep”, “setMode”, etc.
      2. Writes a new URL for `{ mode, slideId, step }`.
      3. replace matters for “sync state without polluting history” cases (for
         example: normalizing a missing step query param, or redirect-like
         behavior).
   3. Subscribe: `subscribe(listener)`
      1. Deck needs to react to external navigation (browser back/forward
         buttons, user typing a URL, links elsewhere in the app).
      2. Notifies `useDeck` when the location changes.
      3. Keeps back/forward and manual URL edits in sync.
   4. Build links: `createHref(next)`
      1. Produces a URL string for `{ mode, slideId, step }`.
      2. Used for link rendering and copy-to-clipboard style UI.

#### Responsibilities by component

Deck

1. Provide deck context to descendants.
2. Call `useDeck` to build the engine state from declared slides.
3. Render two separate subtrees:
   1. Slide content subtree: renders the active slide's `component`.
   2. Overture UI subtree: renders system UI (presenter controls, overlays).
4. Attach keyboard listeners and delegate navigation to `useDeck`.

Slides

1. Provide a single place to declare slide order.
2. Act as a structural wrapper for `Slide` declarations.

Slide

1. Declare an addressable slide entry.
2. Carry `{ id, component }`.
3. Not render slide content directly. `Deck` renders the slide's `component`
   when the slide is active.

#### Rendering model

The engine can render more than one slide during navigation (for example,
outgoing + incoming). The active slide is still selected by `id`.

This keeps slide transitions possible without changing how slides are declared.

#### Keyboard navigation

1. `Deck` attaches a `keydown` listener.
2. The listener calls navigation actions from `useDeck`.
3. Navigation actions call `router.navigate(...)`.
4. `useDeck` updates state by reading route state from the router adapter.
5. Rendering and transitions react to changes in the route-derived state.

Keys:

1. `ArrowRight` advances.
2. `ArrowLeft` goes back.
3. `Space` behaves the same as `ArrowRight`.

The keyboard listener ignores key presses when the event target is a text input,
textarea, or content-editable element.

#### UI navigation

1. Overture UI navigation controls (Prev/Next buttons in the floating menu)
   call the same navigation actions from `useDeck`.
2. Those actions call `router.navigate(...)`.
3. Rendering and transitions react to changes in the route-derived state.

Example shape:

```tsx
import { Deck, Slide, Slides } from "overture-deck";
import { useReactRouterAdapter } from "overture-deck/router/react-router";

function MyPresentation() {
  const router = useReactRouterAdapter();

  return (
    <Deck router={router}>
      <Slides>
        <Slide id="intro" component={Intro} />
        <Slide id="architecture" component={Architecture} />
        <Slide id="demo" component={Demo} />
      </Slides>
    </Deck>
  );
}
```

Under the hood, `useReactRouterAdapter`:

1. Calls React Router hooks (`useNavigate`, `useLocation`, `useSearchParams`).
2. Passes their values into `createReactRouterAdapter`.
3. Returns the adapter object for `<Deck router={...} />`.
