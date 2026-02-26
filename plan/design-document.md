# Overture Deck: Design Document

## 0. Why this exists

Most presentation frameworks optimize for authoring plus a default UI that
looks good out of the box. Overture targets a different problem: teams who want
to bring their own UI and slide patterns, but need the hard parts to be correct
and reusable.

Overture exists to provide a small, type safe engine for:

1. Declarative slide registration without a manifest
2. Deep linking and restore on reload
3. Step logic that behaves consistently
4. Presenter and audience synchronization without a server
5. A composable presenter UI built from headless atoms

## 1. Project overview

**Goal**: Create a headless, type safe, React first presentation library.

**Philosophy**: Provide state, synchronization, routing, and presentation UI as
package exports with clear boundaries. For MVP, keep runtime and UI in
`packages/core` and defer theme packages to a follow-up change.

## Overview

1. A headless presentation engine for React.
2. A theming model based on scoped CSS variables, designed to work with Tailwind
   CSS and shadcn-ui conventions.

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

## Architecture summary

### Package architecture

`packages/core` is the runtime package and the source of the main public API.

**Responsibilities**

1. Deck state machine and invariants
2. Slide registry and order resolution
3. Step registry and step bounds
4. URL synchronization and restore on load
5. Inter-tab sync with leader and follower logic
6. Presenter mode semantics and timer state
7. Rendering boundaries for motion and styling scopes

**Exports**

1. Core authoring primitives: `<Deck>`, `<DeckOutline>`, `<Slide>`, `<Step>`,
   `<SpeakerNotes>`
2. Audience API: `<AudienceViewport>`
3. Presenter API (subpath): `<PresenterUI>`, `<CurrentSlideDisplay>`,
   `<NextSlideDisplay>`, `<SpeakerNotesDisplay>`, `<TimerDisplay>`,
   `<PresenterControls>`
4. Runtime hooks: `useDeck`, `useSlide`, `useStep`, `usePresenter`,
   `useBroadcast`

Theme packages are planned for later and are out of scope for this document
revision.

Slide sizing model:

1. Deck-level default: `<Deck size={{ width: 1280, height: 720 }} />`
2. Per-slide override via `SlideFrame`

## Technical stack

1. `packages/core`
   1. React 19+
   2. TypeScript v5+
   3. Routing: internal hash router (default), optionally implemented with
      React Router DOM hash-routing primitives
   4. State sync: BroadcastChannel API (native browser API)
   5. Animation: Framer Motion v12+
2. Theme packages (later)
   1. Tailwind CSS v4
   2. shadcn/ui token conventions (semantic Tailwind utilities backed by CSS
      variables)
3. Tooling
   1. Turborepo: monorepo management and build system v2+

## Repository structure

The repository is a monorepo managed by Turborepo.

1. `packages/core` is the runtime package.
   1. It owns routing, state, synchronization, and runtime UI behavior.
   2. It exports `Deck`, `DeckOutline`, `Slide`, `SpeakerNotes`,
      `AudienceViewport`, and presenter APIs.
   3. Its package name is `overture-deck`.
2. `apps/minimal` is a demo application.
   1. It uses Vite.
   2. It depends on `overture-deck` using a workspace dependency.
   3. It implements slide content and wires up routing.

Proposed top-level structure:

```text
apps/
  minimal/
packages/
   core/
plan/
```

### Package boundaries

`packages/core` provides the published `overture-deck` package and all public
entry points.

1. `packages/core` provides runtime and UI primitives.
2. `packages/core` defines stable public entry points (`overture-deck`,
   `overture-deck/audience`, `overture-deck/presenter`, and styles).
3. Theme packages are deferred and will be introduced separately.

### Entry points

The package uses subpath entry points so that consumers can choose what they import.

1. Main engine API
   1. `import { Deck, DeckOutline, Slide, SpeakerNotes } from "overture-deck"`
2. Audience helpers
   1. `import { AudienceViewport } from "overture-deck/audience"`
3. Presenter helpers
   1. `import { PresenterUI, PresenterControls, TimerDisplay } from "overture-deck/presenter"`
4. Styles
   1. `import "overture-deck/styles/base.css"`
   2. `import "overture-deck/styles/ui-dark.css"`

### Development workflow

Turborepo coordinates local development between the library and demo apps.

1. `apps/minimal` runs a dev server.
2. `packages/core` runs TypeScript builds and emits types.
3. Changes to `packages/core` are consumed by `apps/minimal` through the workspace dependency.

### Internal rule

1. `packages/core` must not import from theme packages
2. Routing behavior must remain internal and hash-based by default

### Demo app scope

`apps/minimal` exists to verify the library API while it is being built.

1. It defines a small slide deck in code.
2. It uses the default internal hash router.
3. It composes `AudienceViewport` and `PresenterUI` and imports theme CSS.

## Styling and theming

### Styling scopes

Overture renders content under two explicit wrapper elements:

1. Slides are rendered under `.overture-slides`.
2. Overture system UI is rendered under `.overture-ui`.

Both wrappers can use the same Tailwind utilities, but resolve semantic colors
from different CSS variable values.

Slides are owned by the host application. Overture system UI is owned by the
library.

### CSS variable contract

Overture uses shadcn-style semantic tokens such as:

1. `--background`, `--foreground`
2. `--muted`, `--muted-foreground`
3. `--border`, `--ring`
4. `--primary`, `--primary-foreground`
5. `--radius`

The library does not set tokens on `:root`. Token values are scoped under
`.overture-ui` and optionally under `.overture-slides`.

### CSS delivery

The package ships CSS files that the host can import:

1. `overture-deck/styles/base.css`
   1. Defines the scope wrapper classes.
   2. Defines the portal target element used by system UI.
2. `overture-deck/styles/ui-dark.css`
3. `overture-deck/styles/ui-light.css`
4. `overture-deck/styles/slides-default.css`

Host apps can import a base file and one or more theme files.

Example:

```tsx
import "overture-deck/styles/base.css";
import "overture-deck/styles/ui-dark.css";
```

### Portal target for system UI

Some UI primitives render their floating layers using a portal (for example:
popovers, dialogs, tooltips).

If those layers are portaled outside `.overture-ui`, they stop inheriting
`.overture-ui` token values.

To keep system UI theming consistent, `Deck` renders a portal target element
inside `.overture-ui`. System UI code should portal into that element.

Example shape:

```tsx
function Deck(props: DeckProps) {
  return (
    <div className="overture-root">
      <div className={"overture-slides " + (props.slidesClassName ?? "")}>
        {/* ... */}
      </div>
      <div className={"overture-ui " + (props.uiClassName ?? "")}>
        <div data-overture-ui-portal />
        {props.children}
      </div>
    </div>
  );
}
```

System UI helpers can expose a hook that returns the portal target element so
that portaled UI can resolve tokens consistently.

### Tailwind and shadcn-ui dependency boundary

1. `packages/core` does not require Tailwind or shadcn-ui.
2. Theme packages are designed for Tailwind + shadcn-ui semantics.
3. Host apps without Tailwind can still use the runtime by writing their own UI
   components and styling.

### `slidesClassName`

`slidesClassName` allows the host app to apply a modifier class to the
`.overture-slides` wrapper without adding an extra wrapper element.

Use cases:

1. Opt into a packaged slide theme.
2. Apply organization-specific slide scoping styles.
3. Toggle print or recording styles for slides.

Example:

```tsx
<Deck slidesClassName="overture-slides--my-theme">
  <AudienceViewport />
  <PresenterUI />
</Deck>
```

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
   5. Audience mode is read-only and never drives navigation.
   6. Audience mode route does not encode slide or step; slide and step are
      derived from synchronized presenter state.
4. Navigate to next/previous slide
5. Support steps within a slide
6. Advance to the next step, then move to the next slide when steps are
   exhausted
7. Go back to the previous step, then move to the previous slide when stepping
   past the start
8. Deep link presenter mode to a specific slide and step
9. Restore presenter slide and step on page reload
10. Keep multiple tabs in sync without requiring a server
11. Expose enough state for apps to build their own UI (mode, slide id, step,
    total steps, navigation availability)

### Deck, DeckOutline, Slide

`Deck`, `DeckOutline`, and `Slide` define the authoring surface. The runtime
logic is owned by `useDeck`. The `Deck` component is a thin provider wrapper
around that hook.

#### Deck state

1. Slide registry
   1. Slide registration entry: `{ id, component, notes }`
      1. `id` is a stable identifier used for navigation and deep links.
      2. `component` renders the slide content.
      3. `notes` is declared through `SpeakerNotes` and feeds presenter
         metadata.
   2. Registry representation
      1. Ordered list of slide entries, derived from `<DeckOutline>` /
         `<Slide>`.
      2. Lookup by `id` for navigation.

2. Entering slide
   1. `enteringSlideId`
   2. `enteringSlide` (resolved from the registry)

#### Internal hash router

1. Read route state from the hash fragment.
   1. Returns either `{ mode: "audience" }` or
      `{ mode: "presenter", slideId, step }`.
   2. In presenter mode, `useDeck` resolves `slideId` into the active slide.
   3. In audience mode, `useDeck` derives active slide and step from
      synchronized presenter state.
2. Write route state to the hash fragment.
   1. Presenter mode writes `#/presenter/:slideId?step=:step`.
   2. Audience mode writes `#/audience`.
   3. Supports push and replace behavior.
3. Subscribe to hash changes.
   1. Notifies `useDeck` when hash location changes.
   2. Keeps back/forward and manual hash edits in sync.
4. Build links for hash routes.
   1. Produces a URL string for either `#/audience` or
      `#/presenter/:slideId?step=:step`.
   2. Used for link rendering and copy-to-clipboard style UI.

#### Responsibilities by component

Deck

1. Provide deck context to descendants.
2. Call `useDeck` to build the engine state from declared slides.
3. Render two separate subtrees:
   1. Slide content subtree: renders the active slide's `component`.
   2. Overture UI subtree: renders system UI (presenter controls).
   3. Render a portal target element inside the Overture UI subtree for portaled
      system UI layers.
4. Attach keyboard listeners and delegate navigation to `useDeck`.

DeckOutline

1. Provide a single place to declare slide order.
2. Act as a structural wrapper for `Slide` declarations.

Slide

1. Declare an addressable slide entry.
2. Carry `{ id, component, notes }` where `notes` comes from `SpeakerNotes`.
3. Not render slide content directly. `Deck` renders the slide's `component`
   when the slide is active.

AudienceViewport

1. Render slide content for the audience view.
2. Render slide transitions.
3. Render only slide content.
4. Render inside the `.overture-slides` styling scope.
5. Not impose styling beyond what is required to lay out and transition slides.
6. Render what was passed to `Slide.component`.

PresenterUI

1. Render presenter mode controls and presenter-only runtime information.
2. Render inside the `.overture-ui` styling scope.
3. Not render slide content.
4. Not participate in slide transitions by default.
5. Portal floating layers into the Overture UI portal target.

#### Rendering model

The engine can render more than one slide during navigation (for example,
outgoing + incoming). The active slide is still selected by `id`.

This keeps slide transitions possible without changing how slides are declared.

#### Transitions

Overture does not animate slides directly. The engine emits a `DeckTransition`
value that describes the navigation that occurred. `AudienceViewport` decides
how to render transitions using Framer Motion.

Transition lifecycle:

1. A navigation action occurs (keyboard, UI, browser history, URL edit,
   broadcast sync).
2. In presenter mode, the internal hash router updates the URL hash.
3. In audience mode, synchronized presenter state updates the active slide and
   step.
4. `useDeck` reads the next route state from the hash and resolves slide ids
   into registry entries in presenter mode.
5. `useDeck` computes a `DeckTransition` by comparing the previous route-derived
   state to the next route-derived state.
6. `AudienceViewport` renders:
   1. The entering slide when `enteringSlideId` resolves.
   2. The leaving slide when `leavingSlideId` resolves.
7. `AudienceViewport` uses `AnimatePresence` to animate the leaving slide out
   and the entering slide in.
8. When the exit animation completes, the leaving slide unmounts.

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
   2. It provides a stable identifier for logging and debugging navigation
      sequences.
2. Add `DeckTransition.timestampMs: number`.
   1. It provides timing context for analytics and debugging.
3. Add a gesture initiator for swipe navigation.
   1. It allows distinguishing pointer-driven navigation from keyboard
      navigation.

#### Navigation

1. Keyboard navigation
   1. `Deck` attaches a `keydown` listener.
   2. In presenter mode, the listener calls navigation actions from `useDeck`.
   3. In presenter mode, navigation actions write the next hash route.
   4. `useDeck` updates state by reading route state from the hash router.
   5. Rendering and transitions react to route-derived state changes in
      presenter mode and synchronized state changes in audience mode.
   6. The listener ignores key presses when the event target is a text input,
      textarea, or content-editable element.

   Keys:
   1. `ArrowRight` advances.
   2. `ArrowLeft` goes back.
   3. `Space` behaves the same as `ArrowRight`.

2. UI navigation
   1. Presenter UI navigation controls call the same navigation actions from
      `useDeck`.
   2. Those actions write the next hash route.
   3. Rendering and transitions react to changes in the route-derived state.

3. Audience mode behavior
   1. Audience mode does not expose local navigation controls.
   2. Audience mode applies broadcast sync state as the source for active slide
      and step.
   3. Audience mode remains read-only and only renders synchronized slide
      content.

Example shape:

```tsx
import { Deck, Slide, DeckOutline, SpeakerNotes } from "overture-deck";
import { AudienceViewport } from "overture-deck/audience";
import { PresenterUI } from "overture-deck/presenter";

function MyPresentation() {
  return (
    <Deck>
      <DeckOutline>
        <Slide id="intro" component={Intro}>
          <SpeakerNotes>Opening context and motivation</SpeakerNotes>
        </Slide>
        <Slide id="architecture" component={Architecture} />
        <Slide id="demo" component={Demo} />
      </DeckOutline>

      <AudienceViewport />
      <PresenterUI />
    </Deck>
  );
}
```

Under the hood, the internal hash router:

1. Parses presenter and audience state from `window.location.hash`.
2. Writes hash updates for presenter navigation and audience mode transitions.
3. Subscribes to hash change events so `useDeck` reacts to browser history and
   manual hash edits.

## Naming

The npm name `overture` is taken.

Chosen package name: `overture-deck`.

## Open questions for later

1. Multi-device remote control sync (WebSocket or WebRTC)
2. CLI code generation of themes
3. Multi-deck discovery across browser profiles
4. Advanced theming tokens

## Appendix: API sketch

1. `DeckOutline` defines slide order declaratively
2. `Slide` receives content via the `component` prop
3. `SpeakerNotes` is declared as part of a slide definition
4. `AudienceViewport` renders the audience-facing slide content
5. `PresenterUI` is an opinionated composition of presenter primitives exported
   from `overture-deck/presenter`
6. Framer Motion is used throughout the library for transitions and animations

```tsx
import { Deck, Slide, DeckOutline, SpeakerNotes } from "overture-deck";
import { AudienceViewport } from "overture-deck/audience";
import { PresenterUI } from "overture-deck/presenter";

import { Intro } from "./slides/Intro";
import { Architecture } from "./slides/Architecture";
import { Demo } from "./slides/Demo";

export default function DeckApp() {
  return (
    <Deck>
      <DeckOutline>
        <Slide id="intro" component={Intro}>
          <SpeakerNotes>Opening context and motivation</SpeakerNotes>
        </Slide>
        <Slide id="architecture" component={Architecture}>
          <SpeakerNotes>
            Explain internal hash routing and URL-driven state
          </SpeakerNotes>
        </Slide>
        <Slide id="demo" component={Demo} />
      </DeckOutline>

      <AudienceViewport />
      <PresenterUI />
    </Deck>
  );
}
```

Example URLs when the deck is mounted under `/some-path`:

1. Audience route: `/some-path#/audience`
2. Presenter first slide: `/some-path#/presenter/intro`
3. Presenter with steps: `/some-path#/presenter/architecture?step=3`
4. Print: `/some-path#/audience/print`
