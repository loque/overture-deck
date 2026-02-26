# Overture Deck: Headless Presentation Engine for React

## 0. Why this exists

Most presentation frameworks optimize for authoring plus a default UI that looks good out of the box. Overture targets a different problem: teams who want to bring their own UI and slide patterns, but need the hard parts to be correct and reusable.

Overture exists to provide a small, type safe engine for:

1. Declarative slide registration without a manifest
2. Deep linking and restore on reload
3. Step logic that behaves consistently
4. Presenter and audience synchronization without a server
5. A composable presenter UI built from headless atoms

This is an RFC draft intended to guide an MVP build and keep the “headless and easy to modify” promise concrete.

---

## 1. Project overview

**Goal**: Create a headless, type safe, React first presentation library.

**Philosophy**: Provide state, synchronization, and routing primitives (Layer 1) and optional, replaceable components for visual layout and structure (Layer 2). For MVP, ship as a single package with clear internal boundaries.

---

## 2. Technical stack

1. Core: React 19+
2. Routing: internal hash router (default)
3. Language: TypeScript v5+
4. Styling: Tailwind CSS v4 + shadcn/ui
5. State sync: BroadcastChannel API (native browser API)
6. Animation: Framer Motion v12+

---

## 3. Architecture

### 3.0 Styling and theming model

`overture-deck` assumes a **single Tailwind setup** shared between slides and system UI. Theme separation is achieved by **scoping CSS variables**, not by running multiple Tailwind builds.

The library defines two explicit styling scopes:

1. **Slide scope**: slide content rendered by the user
2. **UI scope**: Overture system UI (floating audience menu, presenter UI)

Both scopes rely on the same Tailwind utilities, but resolve semantic styles from **different CSS variable sets**.

This allows Overture to enforce a consistent look for its system UI while still allowing slides to be themed independently.

---

### 3.1 Layer 1: Core engine

**Responsibilities**

1. Deck state machine and invariants
2. Slide registry and order resolution
3. Step registry and step bounds
4. URL synchronization and restore on load
5. Inter tab sync with leader and follower logic
6. Presenter mode semantics and timer state
7. Rendering boundaries for motion and styling scopes

**Exports**

1. Authoring primitives: `<Deck>`, `<Slide>`, `<Step>`
2. Runtime hooks: `useDeck`, `useSlide`, `useStep`, `usePresenter`, `useBroadcast`
3. Presenter components (styled, shadcn friendly): `<CurrentSlideDisplay>`, `<NextSlideDisplay>`, `<SpeakerNotesDisplay>`, `<TimerDisplay>`, `<PresenterControls>`

### 3.2 Layer 2: Default UI helpers (optional)

For MVP, the package ships with a small default set of UI helpers and patterns. These assume Tailwind CSS + shadcn/ui and are designed to be easy to replace.

All default UI helpers respect the **UI styling scope** described above and do not leak styles into slide content.

**Default Layer 2 components (initial list)**

1. `DeckFrame`
  1. Centers the current slide and applies deck level sizing.
  2. Exposes CSS variables like `--deck-width` and `--deck-height`.
2. `SlideFrame`
  1. A visual wrapper that sets per slide sizing and safe area padding.
  2. Intended usage: wrap slide content to control scale and framing.
3. `SlideBackground`
  1. Background layer slot (solid, gradient, image).
4. `SlideGrid`
  1. Optional alignment grid for authoring.
5. `PresenterLayout`
  1. A default presenter screen composition using presenter components.
6. `PresenterPanels`
  1. Simple layout blocks for notes, previews, and controls.
7. Slide patterns
  1. `TitleSlide`, `SplitSlide`, `CodeSlide`.

**How slide size is set**

1. Deck level default size: `<Deck size={{ width: 1280, height: 720 }} />`.
2. Per slide overrides: wrap slide content in `SlideFrame`.
  1. Example: `<SlideFrame size={{ width: 1920, height: 1080 }}>...</SlideFrame>`.
  2. If no override is provided, `SlideFrame` inherits the deck size.

Design constraint: deleting these helpers from an app must not affect engine behavior.

---

## 3.3 Styling scopes and CSS variables

### 3.3.1 Scope wrappers

The library renders content under two explicit wrapper elements:

1. Slides are wrapped in a container with class:
  1. `.overture-slides`
2. System UI is rendered under a container with class:
  1. `.overture-ui`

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

1. Prefer semantic Tailwind utilities (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`)
2. Avoid hardcoded palette utilities (`bg-red-500`, `text-blue-600`)
3. Avoid setting global CSS variables on `:root`

Typography scale and spacing utilities are shared across scopes and are not theme-isolated. This is an accepted constraint.

---

### 3.3.4 Slide theming

Slide content is owned entirely by the user.

1. Slides may use the same Tailwind theme as the app
2. Slides may rely on variables defined under `.overture-slides`
3. Slides may ignore Overture styling entirely and use any styling solution

Overture does not enforce or assume any styling conventions inside slide components beyond providing the `.overture-slides` wrapper.

---

---

## 4. Functional requirements

### 4.1 Navigation and routing (no manifest strategy)

1. No slides.md and no manifest.json
2. The source of truth is derived from `<Deck>` children (specifically `<Slide>` elements)

**Reactive model**

1. The hash route is the source of truth.
2. Rendering is derived from the current URL location.
3. Navigation updates the URL, which then updates what is rendered.

**Slide resolution**

1. `<Deck>` inspects its children and builds an internal registry of slides
2. The registry establishes route ids and ordering for next and prev

**URL structure**

Modes are path segments in the hash fragment, not query params.

1. Presenter route is slide and step addressable:
  1. `#/presenter/:slideId`
  2. `#/presenter/:slideId?step=2`
2. Audience route is passive and does not encode slide or step:
  1. `#/audience`

**Redirects and landing behavior**

1. Visiting `/` redirects to the first slide in presenter mode: `#/presenter/<firstSlideId>`.
2. Visiting `#/presenter` redirects to `#/presenter/<firstSlideId>`.
3. Visiting `#/audience/<anything>` redirects to `#/audience`.

**Deep linking**

1. Reloading at `#/presenter/architecture?step=3` restores the exact state immediately.
2. Reloading at `#/audience` restores audience mode and waits for presenter state sync.

### 4.2 Slide and step primitives

**Declarative steps**

1. `<Step>` renders children only when the active step is reached

**Imperative steps**

1. `useStep(count)` registers steps via logic rather than JSX

**Step logic**

1. Next on a slide with remaining steps increments step
2. Next on last step moves to next slide at step 0
3. Prev from a new slide lands on the last step of the previous slide

**Transitions**

1. Expose route change direction (forward or backward) via context
2. Consumers can wrap slides with `AnimatePresence` and drive animations from direction

### 4.3 Presenter mode and synchronization

**Mechanism**

1. BroadcastChannel API

**Topology**

1. Peer to peer between tabs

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

1. `<CurrentSlideDisplay />` live current slide view
2. `<NextSlideDisplay />` preview of next slide
3. `<SpeakerNotesDisplay />` notes for current slide
4. `<TimerDisplay />` elapsed time
5. `<PresenterControls />` pre styled next, prev, reset controls

---

## 5. Internal hash routing

### 5.1 Recommendation

Yes: ship an internal hash router as the default so host apps do not need to wire Overture into their own routing.

### 5.2 Route state model

The engine owns route parsing and navigation for hash routes.

Key responsibilities:

1. Read the current hash route state.
2. Navigate by writing the next hash route.
3. React to browser hash changes.
4. Preserve host app pathname and search params while changing only the hash fragment.

Internal state shape:

1. Presenter state: `{ mode: 'presenter'; slideId: string; step: number }`.
2. Audience state: `{ mode: 'audience' }`.

### 5.3 Implementation detail

The default hash router can be implemented using `react-router-dom` hash-routing primitives, while keeping routing ownership internal to Overture.

## 6. Naming

The npm name `overture` is taken.

Chosen package name for this RFC: `overture-deck`.

---

## 7. Project structure for an MVP

Single repo, single published package, clear internal boundaries.

### 7.2 Entry points

Use conditional exports to keep imports tidy:

1. Main: `import { Deck, Slide } from 'overture-deck'`
2. Audience helpers: `import { AudienceViewport, AudienceOverlay } from 'overture-deck/audience'`
3. Styles: `import 'overture-deck/styles/base.css'`

### 7.3 Internal rule

1. `core/` must not import from `theme-default/`
2. Routing behavior must remain internal and hash-based by default

---

## 8. Open questions for later

These are explicitly out of scope for the MVP:

1. Multi device remote control sync (WebSocket or WebRTC)
2. CLI code generation of themes
3. Multi deck discovery across browser profiles
4. Advanced theming tokens

---

## 9. Appendix: API sketch

Notes:

1. `Slide` receives its content as a component prop
2. Speaker notes are provided via the `notes` prop
3. Framer Motion is used throughout the library for transitions and animations
4. `Deck` receives a presenter renderer
5. The presenter renderer is responsible for composing presenter UI

```tsx
import { Deck, Slide } from "overture-deck";
import { DefaultPresenterRenderer } from "overture-deck/components/presenter";

import { Intro } from "./slides/Intro";
import { Architecture } from "./slides/Architecture";
import { Demo } from "./slides/Demo";

export default function DeckApp() {
  return (
    <Deck presenterRenderer={DefaultPresenterRenderer}>
      <Slide
        id="intro"
        component={Intro}
        notes="Opening context and motivation"
      />

      <Slide
        id="architecture"
        component={Architecture}
        notes="Explain internal hash routing and URL-driven state"
      />

      <Slide id="demo" component={Demo} />
    </Deck>
  );
}
```

Example URLs when the deck is mounted under `/some-path`:

1. Audience route: `/some-path#/audience`
2. Presenter first slide: `/some-path#/presenter/intro`
3. Presenter with steps: `/some-path#/presenter/architecture?step=3`
4. Print: `/some-path#/audience/print`
