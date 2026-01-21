import { type HTMLAttributes, type ReactNode } from "react";

export type SlideProps = HTMLAttributes<HTMLElement> & {
  id: string;
  children?: ReactNode;
};

export function Slide({ id, children, ...props }: SlideProps) {
  const content = (
    <section data-overture-deck="slide" data-slide-id={id} {...props}>
      {children}
    </section>
  );

  return content;
}
