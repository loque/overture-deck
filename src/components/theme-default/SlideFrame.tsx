import { type CSSProperties, type HTMLAttributes, type ReactNode } from "react";

import { cn } from "../../lib/utils";

type SlideFrameSize = {
  width: number;
  height: number;
};

type SlideFrameProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
  size?: SlideFrameSize;
  safeArea?: number;
};

type SlideFrameStyle = CSSProperties & {
  "--slide-width"?: string;
  "--slide-height"?: string;
  "--slide-safe-area"?: string;
};

function getDefaultSlideSize(): SlideFrameSize {
  const defaultSize: SlideFrameSize = {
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

function normalizeSafeArea(value: number, fallback: number): number {
  const normalizedValue = Number.isFinite(value) ? value : fallback;
  const integerValue = Math.floor(normalizedValue);
  const boundedValue = Math.max(0, integerValue);

  return boundedValue;
}

export function SlideFrame({
  children,
  className,
  size,
  safeArea,
  style,
  ...props
}: SlideFrameProps) {
  const defaultSize = getDefaultSlideSize();
  const safeAreaFallback = 48;
  const resolvedSafeArea = normalizeSafeArea(
    safeArea ?? safeAreaFallback,
    safeAreaFallback,
  );
  const resolvedWidth = size
    ? `${normalizeDimension(size.width, defaultSize.width)}px`
    : "var(--deck-width)";
  const resolvedHeight = size
    ? `${normalizeDimension(size.height, defaultSize.height)}px`
    : "var(--deck-height)";
  const mergedStyle: SlideFrameStyle = {
    "--slide-width": resolvedWidth,
    "--slide-height": resolvedHeight,
    "--slide-safe-area": `${resolvedSafeArea}px`,
    width: resolvedWidth,
    height: resolvedHeight,
    padding: "var(--slide-safe-area)",
    ...style,
  };
  const frameClassName = cn("box-border flex flex-col gap-6", className);

  const content = (
    <div
      data-overture-slide="frame"
      className={frameClassName}
      style={mergedStyle}
      {...props}
    >
      {children}
    </div>
  );

  return content;
}
