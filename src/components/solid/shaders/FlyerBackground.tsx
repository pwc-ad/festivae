import { cx } from "class-variance-authority";
import { throttle } from "es-toolkit";
import type { BoundingBoxInput } from "shaders/core";
import {
  Shader,
  BrushedMetal,
  DotGrid,
  Group,
  ImageTexture,
  MeshGradient,
  SolidColor,
} from "shaders/solid";
import { createSignal } from "solid-js";

import isMotionSafe from "../primitives/motion-safe";

const [hasFadedIn, setHasFadedIn] = createSignal(false);

export default function ShaderEffect() {
  return (
    <Shader
      class={cx(
        "absolute inset-0 z-20 size-full mix-blend-overlay transition-opacity duration-500",
        !hasFadedIn() && "starting:opacity-0",
      )}
      onReady={() => setHasFadedIn(true)}
      disableTelemetry
    >
      <Group>
        <BrushedMetal
          rotation={335}
          // scale={0.0139}
          scale={0.025}
          shape={{
            type: "polygonSDF",
            radius: 0.35,
            sides: 0,
            rounding: 0,
            rotation: 0,
          }}
          shapeType="polygonSDF"
          speed={0.09}
        />
        <SolidColor color="black" />
        <DotGrid
          color="#ffffff"
          density={140}
          dotSize={0.65}
          offset={0.5}
          speedVariance={0}
          twinkle={
            // isMotionSafe()
            //   ? {
            //       type: "mouse",
            //       axis: "y",
            //       curve: 0,
            //       outputMin: 0.1,
            //       outputMax: 0.65,
            //     }
            //   : 0
            isMotionSafe()
              ? {
                  mode: "ping-pong",
                  outputMin: 0,
                  outputMax: 0.75,
                  type: "auto-animate",
                  easing: "sine",
                  speed: 0.1,
                }
              : 0
          }
        />
      </Group>
    </Shader>
  );
}
