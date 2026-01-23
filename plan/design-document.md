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
11. Expose enough state for apps to build their own UI (mode, slide id, step,
    total steps, navigation availability)

### Deck, DeckOutline, Slide

`Deck`, `DeckOutline`, and `Slide` define the authoring surface. The runtime
logic is owned by `useDeck`. The `Deck` component is a thin provider wrapper
around that hook.

#### Deck state

1. Slide registry
   1. Slide registration entry: `{ id, component }`
      1. `id` is a stable identifier used for navigation and deep links.
      2. `component` renders the slide content.
   2. Registry representation
      1. Ordered list of slide entries, derived from `<DeckOutline>` /
         `<Slide>`.
      2. Lookup by `id` for navigation.

2. Entering slide
   1. `enteringSlideId`
   2. `enteringSlide` (resolved from the registry)

#### Router adapter

1. Read route state: `getRouteState()`
   1. Returns `{ mode, slideId, step }`.
   2. `useDeck` resolves `slideId` into the active slide.
   3. Keeps parsing rules (path segments vs query params, defaults, coercion
      like step → number) inside the adapter.
2. Navigate: `navigate(next, opts?)`
   1. Writes a new URL for `{ mode, slideId, step }`.
   2. Supports `replace`.
3. Subscribe: `subscribe(listener)`
   1. Notifies `useDeck` when the location changes.
   2. Keeps back/forward and manual URL edits in sync.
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

DeckOutline

1. Provide a single place to declare slide order.
2. Act as a structural wrapper for `Slide` declarations.

Slide

1. Declare an addressable slide entry.
2. Carry `{ id, component }`.
3. Not render slide content directly. `Deck` renders the slide's `component`
   when the slide is active.

AudienceViewport

1. Render slide content for the audience view.
2. Render slide transitions.
3. Render only slide content.
4. Render inside the `.overture-slides` styling scope.
5. Not impose styling beyond what is required to lay out and transition slides.
6. Render what was passed to `Slide.component`.

AudienceOverlay

1. Render audience mode UI controls (for example: floating navigation).
2. Render inside the `.overture-ui` styling scope.
3. Not render slide content.
4. Not participate in slide transitions by default.

#### Rendering model

The engine can render more than one slide during navigation (for example,
outgoing + incoming). The active slide is still selected by `id`.

This keeps slide transitions possible without changing how slides are declared.

#### Transitions

Overture does not animate slides directly. The engine emits a `DeckTransition`
value that describes the navigation that occurred. `AudienceViewport` decides
how to render transitions using Framer Motion.

Transition lifecycle:

1. A navigation action occurs (keyboard, UI, browser history, URL edit, broadcast sync).
2. The router adapter updates the URL.
3. `useDeck` reads the next route state via the adapter and resolves slide ids into registry entries.
4. `useDeck` computes a `DeckTransition` by comparing the previous route-derived state to the next route-derived state.
5. `AudienceViewport` renders:
   1. The entering slide when `enteringSlideId` resolves.
   2. The leaving slide when `leavingSlideId` resolves.
6. `AudienceViewport` uses `AnimatePresence` to animate the leaving slide out and the entering slide in.
7. When the exit animation completes, the leaving slide unmounts.

`DeckTransition` has this shape:

```ts
type DeckTransitionKind = "slide" | "step";

type DeckTransitionInitiator =
  | "keyboard"
  | "ui"
  | "url"
  | "browser"
  | "broadcast";

type DeckTransitionType = "adjacent" | "jump" | "restore" | "sync";

type DeckTransitionDirection = "left" | "right" | null;

type DeckTransition = {
  kind: DeckTransitionKind;
  initiator: DeckTransitionInitiator;
  type: DeckTransitionType;
  direction: DeckTransitionDirection;
  enteringSlideId: string | null;
  leavingSlideId: string | null;
  enteringStep: number | null;
  leavingStep: number | null;
};
```

Values mean:

1. `kind`
   1. `"slide"` when `slideId` changes.
   2. `"step"` when `step` changes and `slideId` stays the same.
2. `initiator`
   1. `"keyboard"` when the deck navigates due to a keyboard event.
   2. `"ui"` when the deck navigates due to an Overture UI interaction.
   3. `"url"` when navigation was initiated by a URL change (deep link, manual
      edit, link).
   4. `"browser"` when navigation was initiated by browser history controls
      (back/forward).
   5. `"broadcast"` when navigation was initiated by cross-tab sync.
3. `type`
   1. `"adjacent"` when navigation is between two adjacent slides in registry
      order.
   2. `"jump"` when navigation is between non-adjacent slides.
   3. `"restore"` when navigation represents state restoration on initial load.
   4. `"sync"` when navigation represents follower state being updated to match
      a leader.
4. `direction`
   1. `"right"` when navigating forward by slide order.
   2. `"left"` when navigating backward by slide order.
   3. `null` when direction is not meaningful (for example: `type: "restore"`).
5. `enteringSlideId` and `leavingSlideId`
   1. Identify the slide that should enter and the slide that should leave.
   2. Both can be `null` when a slide id cannot be resolved and a redirect is
      about to occur.
6. `enteringStep` and `leavingStep`
   1. Track step changes for both slide and step transitions.
   2. For `kind: "step"`, `enteringSlideId` and `leavingSlideId` are the same
      slide id.

Direction and type are derived from slide registry order:

1. If both slide ids are known, compare registry indices.
2. If indices differ by 1, `type` is `"adjacent"`.
3. If indices differ by more than 1, `type` is `"jump"`.

Future ideas (do not implement for now):

1. Add `DeckTransition.id: number` as a monotonically increasing sequence.
   1. It allows consumers to ignore stale or out-of-order transitions.
   2. It provides a stable identifier for logging and debugging navigation sequences.
2. Add `DeckTransition.timestampMs: number`.
   1. It provides timing context for analytics and debugging.
3. Add a gesture initiator for swipe navigation.
   1. It allows distinguishing pointer-driven navigation from keyboard navigation.

#### Navigation

1. Keyboard navigation
   1. `Deck` attaches a `keydown` listener.
   2. The listener calls navigation actions from `useDeck`.
   3. Navigation actions call `router.navigate(...)`.
   4. `useDeck` updates state by reading route state from the router adapter.
   5. Rendering and transitions react to changes in the route-derived state.
   6. The listener ignores key presses when the event target is a text input,
      textarea, or content-editable element.

   Keys:
   1. `ArrowRight` advances.
   2. `ArrowLeft` goes back.
   3. `Space` behaves the same as `ArrowRight`.

2. UI navigation
   1. Overture UI navigation controls (Prev/Next buttons in the floating menu)
      call the same navigation actions from `useDeck`.
   2. Those actions call `router.navigate(...)`.
   3. Rendering and transitions react to changes in the route-derived state.

Example shape:

```tsx
import { Deck, Slide, DeckOutline } from "overture-deck";
import { AudienceOverlay, AudienceViewport } from "overture-deck/audience";
import { useReactRouterAdapter } from "overture-deck/router/react-router";

function MyPresentation() {
  const router = useReactRouterAdapter();

  return (
    <Deck router={router}>
      <DeckOutline>
        <Slide id="intro" component={Intro} />
        <Slide id="architecture" component={Architecture} />
        <Slide id="demo" component={Demo} />
      </DeckOutline>

      <AudienceViewport />
      <AudienceOverlay />
    </Deck>
  );
}
```

Under the hood, `useReactRouterAdapter`:

1. Calls React Router hooks (`useNavigate`, `useLocation`, `useSearchParams`).
2. Passes their values into `createReactRouterAdapter`.
3. Returns the adapter object for `<Deck router={...} />`.
