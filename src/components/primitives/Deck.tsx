import { type HTMLAttributes, type ReactNode } from "react";

type DeckProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
};

export function Deck({ children, ...props }: DeckProps) {
  const content = (
    <div data-overture-deck="deck" {...props}>
      {children}
    </div>
  );

  return content;
}
