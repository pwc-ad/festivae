import createMediaQuery from "@solid-primitives/media";
import { isServer } from "solid-js/web";

const isMotionSafe = isServer
  ? () => false
  : createMediaQuery("(prefers-reduced-motion: no-preference)");

export default isMotionSafe;
