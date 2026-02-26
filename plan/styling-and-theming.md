# Overture Deck: Styling and Theming Design Document

## 0. Scope

This document covers styles, themes, CSS tokens, and Tailwind integration for
`overture-deck`.

## 1. Styling scopes

Overture renders content under two explicit wrapper elements:

1. Slides are rendered under `.overture-slides`.
2. Overture system UI is rendered under `.overture-ui`.

Both wrappers can use the same Tailwind utilities, but resolve semantic colors
from different CSS variable values.

Slides are owned by the host application. Overture system UI is owned by the
library.

## 2. CSS variable contract

Overture uses shadcn-style semantic tokens such as:

1. `--background`, `--foreground`
2. `--muted`, `--muted-foreground`
3. `--border`, `--ring`
4. `--primary`, `--primary-foreground`
5. `--radius`

The library does not set tokens on `:root`. Token values are scoped under
`.overture-ui` and optionally under `.overture-slides`.

## 3. CSS delivery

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

## 4. Portal target for system UI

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

## 5. Tailwind and shadcn-ui dependency boundary

1. `packages/core` does not require Tailwind or shadcn-ui.
2. Theme packages are designed for Tailwind + shadcn-ui semantics.
3. Host apps without Tailwind can still use the runtime by writing their own UI
   components and styling.

## 6. `slidesClassName`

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

## 7. Styling and theme entry points

The package uses style entry points and subpaths for authoring:

1. Main API: `import { Deck, DeckOutline, Slide, SpeakerNotes } from
"overture-deck"`
2. Audience API: `import { AudienceViewport } from "overture-deck/audience"`
3. Presenter API: `import { PresenterUI, PresenterControls, TimerDisplay } from
"overture-deck/presenter"`
4. Style imports:
   1. `import "overture-deck/styles/base.css"`
   2. `import "overture-deck/styles/ui-dark.css"`

## 8. Open questions

1. CLI code generation of themes
2. Advanced theming tokens
