import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  const mergedClassName = twMerge(clsx(inputs));

  return mergedClassName;
}
