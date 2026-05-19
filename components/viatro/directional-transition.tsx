import { ViewTransition } from "react";

const enter = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  /** Par con app/(app)/loading.tsx exit="slide-down" (reveal tras Suspense) */
  default: "slide-up",
} as const;

const exit = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "none",
} as const;

/**
 * Wraps page content to animate on hierarchical navigation (forward/back).
 * Lateral navigation (sidebar links without addTransitionType) is silent.
 * Works in both Server and Client Components.
 */
export function DirectionalTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition enter={enter} exit={exit} default="none">
      {children}
    </ViewTransition>
  );
}
