import { type HTMLAttributes, type ReactNode } from "react";

import { CurrentSlideDisplay } from "../presenter/CurrentSlideDisplay";
import { NextSlideDisplay } from "../presenter/NextSlideDisplay";
import { PresenterControls } from "../presenter/PresenterControls";
import { SpeakerNotesDisplay } from "../presenter/SpeakerNotesDisplay";
import { TimerDisplay } from "../presenter/TimerDisplay";
import { cn } from "../../lib/utils";

type PresenterLayoutProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
};

function renderDefaultLayout(): ReactNode {
  const layout = (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Current</h2>
        <CurrentSlideDisplay className="border" />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Next</h2>
        <NextSlideDisplay className="border" />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Notes</h2>
        <SpeakerNotesDisplay className="border" />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Timer</h2>
        <TimerDisplay className="border" />
        <PresenterControls />
      </section>
    </div>
  );

  return layout;
}

export function PresenterLayout({
  children,
  className,
  ...props
}: PresenterLayoutProps) {
  const defaultLayout = renderDefaultLayout();
  const resolvedChildren = children ?? defaultLayout;
  const layoutClassName = cn("w-full", className);

  const content = (
    <div
      data-overture-presenter="layout"
      className={layoutClassName}
      {...props}
    >
      {resolvedChildren}
    </div>
  );

  return content;
}
