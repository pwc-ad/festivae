import {
  type JSXElement,
  type JSX,
  createUniqueId,
  mergeProps,
  onMount,
} from "solid-js";
import type { RenderAndSlotProps } from "./types";
import {
  supportsInterestFor,
  supportsInvokerCommands,
} from "../../lib/constants";
import RenderOrSlot from "./RenderOrSlot";
import { cx } from "class-variance-authority";
import { Dynamic } from "solid-js/web";

type AnchorProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement>;
type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement>;
type DivProps = JSX.HTMLAttributes<HTMLDivElement>;

type PopoverProps<T extends "a" | "button"> = RenderAndSlotProps<
  "content",
  HTMLDivElement
> &
  (JSX.IntrinsicElements[T] extends JSX.HTMLAttributes<
    infer E extends HTMLElement
  >
    ? RenderAndSlotProps<"trigger", E>
    : never) &
  (T extends "button"
    ? { type?: ButtonProps["popover"] | "hint" }
    : { type?: never }) & {
    as?: T;
    children?: JSXElement;
    open?: boolean;
  };

export default function Popover<T extends "a" | "button" = "button">(
  props: PopoverProps<T>,
) {
  const isButton = () => props?.as !== "a";
  const isHint = () => props.type === "hint";

  const id = createUniqueId();

  const defaultProps = mergeProps(props, {
    as: "button",
    type: isButton() ? "auto" : "hint",
  });

  let trigger: HTMLButtonElement = null!;
  let popover: HTMLDivElement = null!;

  const togglePopover = (open: boolean) => {
    if (supportsInvokerCommands) {
      return;
    }
    if (open) {
      popover.showPopover();
    } else {
      popover.hidePopover();
    }
  };

  const showPopover = () => togglePopover(true);
  const hidePopover = () => togglePopover(false);

  const toggleHint = (open: boolean) => {
    if (supportsInterestFor) {
      return;
    }
    togglePopover(open);
  };

  const showHint = () => toggleHint(true);
  const hideHint = () => toggleHint(false);

  const triggerProps = () => {
    const _isHint = isHint();
    const sharedProps = Object.assign(
      {
        interestfor: _isHint ? id : undefined,
      },
      {
        onClick: _isHint ? undefined : showPopover,
        onFocus: _isHint ? showHint : undefined,
        onBlur: _isHint ? hideHint : undefined,
        onMouseEnter: _isHint ? showHint : undefined,
        onMouseLeave: _isHint ? hideHint : undefined,
      } satisfies AnchorProps | ButtonProps,
      props.triggerProps,
    );

    if (isButton()) {
      const command = (defaultProps.triggerProps as ButtonProps | undefined)
        ?.command;
      return Object.assign(sharedProps, {
        command: _isHint ? undefined : (command ?? "toggle-popover"),
        commandfor: _isHint ? undefined : id,
        type: "button",
      } satisfies ButtonProps);
    }

    return sharedProps;
  };

  onMount(() => {
    if (props.open && isButton() && !isHint()) {
      trigger.click();
    }
  });

  return (
    <>
      <Dynamic {...triggerProps()} ref={trigger} component={defaultProps.as}>
        <RenderOrSlot element={defaultProps.trigger} name="trigger" />
      </Dynamic>

      <div
        {...props.contentProps}
        class={cx([
          "translate-y-0 rounded-md border border-white/5 bg-neutral-800 p-2 text-neutral-100 inset-shadow-sm inset-shadow-neutral-50/50 [position-area:top] motion-safe:transition starting:translate-y-1/4 starting:scale-90 starting:opacity-0",
          props.contentProps?.class,
        ])}
        ref={popover}
        autofocus
        id={id}
        popover={defaultProps.type as DivProps["popover"]}
        onClose={hidePopover}
        tabindex="-1"
      >
        <RenderOrSlot element={defaultProps.content} name="content" />
      </div>
    </>
  );
}
