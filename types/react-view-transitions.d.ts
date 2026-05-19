// Type augmentations for React View Transitions API (available in Next.js App Router
// when experimental.viewTransition is enabled — React canary build).

import type { ReactNode } from "react";

declare module "react" {
  interface ViewTransitionClassPerType {
    default: string;
    [type: string]: string;
  }

  type ViewTransitionClass = string | ViewTransitionClassPerType;

  const ViewTransition: (props: {
    children?: ReactNode;
    /** Applied on every trigger unless overridden. "none" disables the default cross-fade. */
    default?: ViewTransitionClass;
    /** Animation when this VT first inserts during a Transition. */
    enter?: ViewTransitionClass;
    /** Animation when this VT first removes during a Transition. */
    exit?: ViewTransitionClass;
    /** Animation for shared-element morph when paired by name. */
    share?: ViewTransitionClass;
    /** Unique name for shared-element transitions. */
    name?: string;
    onEnter?: (
      instance: ViewTransitionInstance,
      types: string[]
    ) => (() => void) | void;
    onExit?: (
      instance: ViewTransitionInstance,
      types: string[]
    ) => (() => void) | void;
    onUpdate?: (
      instance: ViewTransitionInstance,
      types: string[]
    ) => (() => void) | void;
    onShare?: (
      instance: ViewTransitionInstance,
      types: string[]
    ) => (() => void) | void;
  }) => ReactNode;

  interface ViewTransitionInstance {
    old: Element;
    new: Element;
    group: Element;
    imagePair: Element;
    name: string;
  }

  /** Tag the current Transition with a named type for type-keyed ViewTransition props. */
  function addTransitionType(type: string): void;
}
