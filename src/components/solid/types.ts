import type { JSXElement, JSX } from "solid-js";

export type RenderAndSlotProps<T extends string, E extends HTMLElement> = {
  [K in T]?: JSXElement;
} & {
  [K in T extends "children" ? "props" : `${T}Props`]?: JSX.HTMLAttributes<E>;
};
