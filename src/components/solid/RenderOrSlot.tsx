import { Show, type JSXElement } from "solid-js";

interface Props<T extends string> {
  element?: JSXElement;
  name: T;
}

export default function RenderOrSlot<T extends string>(props: Props<T>) {
  return (
    <Show
      when={props.element !== undefined}
      fallback={<slot name={props.name} />}
    >
      {props.element}
    </Show>
  );
}
