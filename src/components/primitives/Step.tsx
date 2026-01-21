import { type ReactNode } from "react";

type StepProps = {
  children?: ReactNode;
};

export function Step({ children }: StepProps) {
  const content = <>{children}</>;

  return content;
}
