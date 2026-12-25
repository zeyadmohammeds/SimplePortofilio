import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealVariant = "up" | "left" | "right" | "scale";

/**
 * Thin wrapper that tags its child for the global ScrollEngine
 * ([data-reveal] triggers). Prefer plain data-* attributes inline
 * when a component already renders its own root element.
 */
export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  as?: "div" | "span" | "section";
}) {
  return (
    <Tag
      data-reveal={variant}
      data-delay={delay || undefined}
      className={cn(className)}
    >
      {children}
    </Tag>
  );
}
