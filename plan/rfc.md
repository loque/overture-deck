# Overture Deck: Headless Presentation Engine for React

## 0. Why this exists

Most presentation frameworks optimize for authoring plus a default UI that looks good out of the box. Overture targets a different problem: teams who want to bring their own UI and slide patterns, but need the hard parts to be correct and reusable.

Overture exists to provide a small, type safe engine for:

- Declarative slide registration without a manifest
- Deep linking and restore on reload
- Step logic that behaves consistently
- Presenter and audience synchronization without a server
- A composable presenter UI built from headless atoms

This is an RFC draft intended to guide an MVP build and keep the “headless and easy to modify” promise concrete.

---

## 1. Project overview

**Goal**: Create a headless, type safe, React first presentation library.

**Philosophy**: Provide state, synchronization, and routing primitives (Layer 1) and optional, replaceable components for visual layout and structure (Layer 2). For MVP, ship as a single package with clear internal boundaries.

---

## 2. Technical stack

- Core: React 19+
- Routing: React Router DOM v7 (default adapter)
- Language: TypeScript v5+
- Styling: Tailwind CSS v4 + shadcn/ui
- State sync: BroadcastChannel API (native browser API)
- Animation: Framer Motion v12+

---

## 3. Architecture

### 3.0 Styling and theming model

`overture-deck` assumes a **single Tailwind setup** shared between slides and system UI. Theme separation is achieved by **scoping CSS variables**, not by running multiple Tailwind builds.

The library defines two explicit styling scopes:

- **Slide scope**: slide content rendered by the user
- **UI scope**: Overture system UI (floating audience menu, presenter UI)

Both scopes rely on the same Tailwind utilities, but resolve semantic styles from **different CSS variable sets**.

This allows Overture to enforce a consistent look for its system UI while still allowing slides to be themed independently.

---

### 3.1 Layer 1: Core engine

**Responsibilities**

- Deck state machine and invariants
- Slide registry and order resolution
- Step registry and step bounds
- URL synchronization and restore on load
- Inter tab sync with leader and follower logic
- Presenter mode semantics and timer state
- Rendering boundaries for motion and styling scopes

**Exports**

- Authoring primitives: `<Deck>`, `<Slide>`, `<Step>`
- Runtime hooks: `useDeck`, `useSlide`, `useStep`, `usePresenter`, `useBroadcast`
- Presenter components (styled, shadcn friendly): `<CurrentSlideDisplay>`, `<NextSlideDisplay>`, `<SpeakerNotesDisplay>`, `<TimerDisplay>`, `<PresenterControls>`

**Responsibilities**

- Deck state machine and invariants
- Slide registry and order resolution
- Step registry and step bounds
- URL synchronization and restore on load
- Inter tab sync with leader and follower logic
- Presenter mode semantics and timer state

**Exports**

- Authoring primitives: `<Deck>`, `<Slide>`, `<Step>`
- Runtime hooks: `useDeck`, `useSlide`, `useStep`, `usePresenter`, `useBroadcast`
- Presenter components (styled, shadcn friendly): `<CurrentSlideDisplay>`, `<NextSlideDisplay>`, `<SpeakerNotesDisplay>`, `<TimerDisplay>`, `<PresenterControls>`

### 3.2 Layer 2: Default UI helpers (optional)

For MVP, the package ships with a small default set of UI helpers and patterns. These assume Tailwind CSS + shadcn/ui and are designed to be easy to replace.

All default UI helpers respect the **UI styling scope** described above and do not leak styles into slide content.

For MVP, the package ships with a small default set of UI helpers and patterns. These assume Tailwind CSS + shadcn/ui and are designed to be easy to replace.

**Default Layer 2 components (initial list)**

- `DeckFrame`
  - Centers the current slide and applies deck level sizing.
  - Exposes CSS variables like `--deck-width` and `--deck-height`.

- `SlideFrame`
  - A visual wrapper that sets per slide sizing and safe area padding.
  - Intended usage: wrap slide content to control scale and framing.

- `SlideBackground`
  - Background layer slot (solid, gradient, image).

- `SlideGrid`
  - Optional alignment grid for authoring.

- `PresenterLayout`
  - A default presenter screen composition using presenter components.

- `PresenterPanels`
  - Simple layout blocks for notes, previews, and controls.

- Slide patterns
  - `TitleSlide`, `SplitSlide`, `CodeSlide`.

**How slide size is set**

- Deck level default size: `<Deck size={{ width: 1280, height: 720 }} />`.
- Per slide overrides: wrap slide content in `SlideFrame`.
  - Example: `<SlideFrame size={{ width: 1920, height: 1080 }}>...</SlideFrame>`.
  - If no override is provided, `SlideFrame` inherits the deck size.

Design constraint: deleting these helpers from an app must not affect engine behavior.

---

## 3.3 Styling scopes and CSS variables

### 3.3.1 Scope wrappers

The library renders content under two explicit wrapper elements:

- Slides are wrapped in a container with class:
  - `.overture-slides`

- System UI is rendered under a container with class:
  - `.overture-ui`

All Overture system UI (audience overlay, presenter UI) **must** render inside the `.overture-ui` subtree. Slides always render inside `.overture-slides`.

If system UI uses portals, the portal target must live inside the `.overture-ui` container to preserve variable scoping.

---

### 3.3.2 Variable-based theming

Overture relies on shadcn-style semantic CSS variables. Tailwind utilities such as `bg-background`, `text-foreground`, `border-border`, etc. resolve values from these variables.

By defining different variable values under `.overture-slides` and `.overture-ui`, the same Tailwind utilities produce different visual results.

Example:

```css
.overture-slides {
  --background: 0 0% 100%;
  --foreground: 222 84% 5%;
  --primary: 222 84% 5%;
  --primary-foreground: 210 40% 98%;
  --muted: 210 40% 96%;
  --muted-foreground: 215 16% 47%;
  --border: 214 32% 91%;
  --ring: 222 84% 5%;
  --radius: 12px;
}

.overture-ui {
  --background: 222 84% 5%;
  --foreground: 210 40% 98%;
  --primary: 210 40% 98%;
  --primary-foreground: 222 84% 5%;
  --muted: 217 33% 17%;
  --muted-foreground: 215 20% 65%;
  --border: 217 33% 17%;
  --ring: 210 40% 98%;
  --radius: 10px;
}
```

This approach enforces consistent theming for Overture UI while allowing slides to use a completely different look.

---

### 3.3.3 Rules for Overture UI components

To make this model reliable, Overture system UI components must follow these rules:

- Prefer semantic Tailwind utilities (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`)
- Avoid hardcoded palette utilities (`bg-red-500`, `text-blue-600`)
- Avoid setting global CSS variables on `:root`

Typography scale and spacing utilities are shared across scopes and are not theme-isolated. This is an accepted constraint.

---

### 3.3.4 Slide theming

Slide content is owned entirely by the user.

- Slides may use the same Tailwind theme as the app
- Slides may rely on variables defined under `.overture-slides`
- Slides may ignore Overture styling entirely and use any styling solution

Overture does not enforce or assume any styling conventions inside slide components beyond providing the `.overture-slides` wrapper.

---

---

## 4. Functional requirements

### 4.1 Navigation and routing (no manifest strategy)

- No slides.md and no manifest.json
- The source of truth is derived from `<Deck>` children (specifically `<Slide>` elements)

**Reactive model**

- The URL is the source of truth.
- Rendering is derived from the current URL location.
- Navigation updates the URL, which then updates what is rendered.

**Slide resolution**

- `<Deck>` inspects its children and builds an internal registry of slides
- The registry establishes route ids and ordering for next and prev

**URL structure**

Modes are path segments, not query params.

1. Presenter route is slide and step addressable:
1. `presenter/:slideId`
1. `presenter/:slideId?step=2`
1. Audience route is passive and does not encode slide or step:
1. `/audience`

**Redirects and landing behavior**

1. Visiting `/` redirects to the first slide in presenter mode: `/presenter/<firstSlideId>`.
2. Visiting `/presenter` redirects to `/presenter/<firstSlideId>`.
3. Visiting `/audience/<anything>` redirects to `/audience`.

**Deep linking**

1. Reloading at `/presenter/architecture?step=3` restores the exact state immediately.
2. Reloading at `/audience` restores audience mode and waits for presenter state sync.

### 4.2 Slide and step primitives

**Declarative steps**

- `<Step>` renders children only when the active step is reached

**Imperative steps**

- `useStep(count)` registers steps via logic rather than JSX

**Step logic**

- Next on a slide with remaining steps increments step
- Next on last step moves to next slide at step 0
- Prev from a new slide lands on the last step of the previous slide

**Transitions**

- Expose route change direction (forward or backward) via context
- Consumers can wrap slides with `AnimatePresence` and drive animations from direction

### 4.3 Presenter mode and synchronization

**Mechanism**

- BroadcastChannel API

**Topology**

- Peer to peer between tabs

**Source of truth**

1. Presenter tabs act as leaders.
2. Audience tabs are always followers and never drive navigation.

**Behavior**

1. When an audience tab opens and a presenter exists, it receives immediate sync to presenter state.
2. When an audience tab opens and no presenter exists, it renders a `Waiting for presenter` screen.
3. When an audience tab loses presenter sync after being connected, it renders disconnected UI and keeps the last synced slide and step visible.
4. Multiple presenter tabs stay in lock step.
5. A new presenter tab requests current state from existing peers on load.

**Speaker notes**

1. Notes are provided as data via the `notes` prop on `Slide`.
2. Notes are never rendered in audience mode.
3. Presenter mode can access notes through presenter APIs and render them as needed.

### 4.4 Presenter interface as composable atoms

Overture does not force a single presenter screen. It exports atomic components that users can arrange.

- `<CurrentSlideDisplay />` live current slide view
- `<NextSlideDisplay />` preview of next slide
- `<SpeakerNotesDisplay />` notes for current slide
- `<TimerDisplay />` elapsed time
- `<PresenterControls />` pre styled next, prev, reset controls

---

## 5. Routing as an adapter

### 5.1 Recommendation

Yes: ship a React Router DOM v7 adapter as the default, and expose a small adapter interface so others can implement their own.

### 5.2 Adapter interface concept

The engine should depend on a minimal interface, not on React Router directly.

Key responsibilities:

- Read the current route state from the underlying router
- Navigate by writing a new URL
- Provide a way for the engine to react to location changes
- Support mounting under any base path (the host app decides where the deck lives)

Suggested interface shape:

1. `getRouteState(): { mode: 'audience' } | { mode: 'presenter'; slideId: string; step: number }`
2. `navigatePresenter(next: { slideId: string; step: number }, opts?: { replace?: boolean }): void`
3. `subscribe(listener: () => void): () => void`
4. Optional: `getBasePath?(): string` if the adapter needs to report the mount path

### 5.3 Shipping strategy for MVP

Single package, multiple entry points:

- `overture-deck/router/react-router` exports the adapter and helpers to wire it up
- `overture-deck/router/types` exports the interface types for custom adapters

This avoids a monorepo and still preserves headless claims.

### 5.3 Shipping strategy for MVP

Single package, multiple entry points:

- `overture/router/react-router` exports the adapter and hooks to wire it up
- `overture/router/types` exports the interface types for custom adapters

This avoids a monorepo and still preserves headless claims.

---

## 6. Naming

The npm name `overture` is taken.

Chosen package name for this RFC: `overture-deck`.

---

## 7. Project structure for an MVP

Single repo, single published package, clear internal boundaries.

### 7.2 Entry points

Use conditional exports to keep imports tidy:

- Main: `import { Deck, Slide } from 'overture-deck'`
- Router: `import { ReactRouterAdapter } from 'overture-deck/router/react-router'`
- Types: `import { DeckRouterAdapter } from 'overture-deck/router/types'`

### 7.3 Internal rule

- `core/` must not import from `theme-default/`
- `core/` must depend only on adapter interfaces, never on React Router modules

---

## 8. Open questions for later

These are explicitly out of scope for the MVP:

- Multi device remote control sync (WebSocket or WebRTC)
- CLI code generation of themes
- Multi deck discovery across browser profiles
- Advanced theming tokens

---

## 9. Appendix: API sketch

Notes:

- `Slide` receives its content as a component prop
- Speaker notes are provided via the `notes` prop
- Framer Motion is used throughout the library for transitions and animations
- `Deck` receives both a router adapter and a presenter renderer
- The presenter renderer is responsible for composing presenter UI

```tsx
import { Deck, Slide } from "overture-deck";
import { createReactRouterAdapter } from "overture-deck/router/react-router";
import { DefaultPresenterRenderer } from "overture-deck/components/presenter";

import { Intro } from "./slides/Intro";
import { Architecture } from "./slides/Architecture";
import { Demo } from "./slides/Demo";

export default function DeckApp() {
  const router = createReactRouterAdapter({
    modes: ["audience", "presenter"],
    defaultMode: "presenter",
  });

  return (
    <Deck router={router} presenterRenderer={DefaultPresenterRenderer}>
      <Slide
        id="intro"
        component={Intro}
        notes="Opening context and motivation"
      />

      <Slide
        id="architecture"
        component={Architecture}
        notes="Explain adapter-based routing and URL-driven state"
      />

      <Slide id="demo" component={Demo} />
    </Deck>
  );
}
```

Example URLs when the deck is mounted under `/some-path`:

1. Audience route: `/some-path/audience`
2. Presenter first slide: `/some-path/presenter/intro`
3. Presenter with steps: `/some-path/presenter/architecture?step=3`
4. Print: `/some-path/audience/print`
