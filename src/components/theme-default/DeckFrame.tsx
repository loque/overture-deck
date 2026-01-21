import { type CSSProperties, type HTMLAttributes, type ReactNode } from "react";

import { cn } from "../../lib/utils";

type DeckFrameSize = {
  width: number;
  height: number;
};

type DeckFrameProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
  size?: DeckFrameSize;
};

type DeckFrameStyle = CSSProperties & {
  "--deck-width"?: string;
  "--deck-height"?: string;
};

function getDefaultDeckSize(): DeckFrameSize {
  const defaultSize: DeckFrameSize = {
    width: 1280,
    height: 720,
  };

  return defaultSize;
}

function normalizeDimension(value: number, fallback: number): number {
  const normalizedValue = Number.isFinite(value) ? value : fallback;
  const integerValue = Math.floor(normalizedValue);
  const boundedValue = Math.max(1, integerValue);

  return boundedValue;
}

export function DeckFrame({
  children,
  className,
  size,
  style,
  ...props
}: DeckFrameProps) {
  const defaultSize = getDefaultDeckSize();
  const resolvedSize = size ?? defaultSize;
  const widthValue = normalizeDimension(resolvedSize.width, defaultSize.width);
  const heightValue = normalizeDimension(
    resolvedSize.height,
    defaultSize.height,
  );
  const deckWidth = `${widthValue}px`;
  const deckHeight = `${heightValue}px`;
  const mergedStyle: DeckFrameStyle = {
    "--deck-width": deckWidth,
    "--deck-height": deckHeight,
    ...style,
  };
  const frameClassName = cn(
    "min-h-screen w-full",
    "flex items-center justify-center",
    className,
  );

  const content = (
    <div
      data-overture-deck="frame"
      className={frameClassName}
      style={mergedStyle}
      {...props}
    >
      {children}
    </div>
  );

  return content;
}
