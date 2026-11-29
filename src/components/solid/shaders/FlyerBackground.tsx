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
import { createSignal, onCleanup, onMount } from "solid-js";
import { createStore } from "solid-js/store";

import isMotionSafe from "../primitives/motion-safe";
import background from "../../../assets/background.png";
import foreground from "../../../assets/foreground.png";
import { getCSSVariable, remToPx } from "../../../lib/utils/css";

const [hasFadedIn, setHasFadedIn] = createSignal(false);

const imageWidth = 1080;
const imageHeight = 1440;

const getWindowSize = () => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

const getScales = () => {
  const { width, height } = getWindowSize();
  const ratios = [width / imageWidth, height / imageHeight] as const;

  return {
    contain: Math.min(...ratios),
    cover: Math.max(...ratios),
  } as const;
};

const getCenteredBoundingBox = (ratio: number) => {
  return {
    width: { value: imageWidth * ratio, unit: "px" },
    height: { value: imageHeight * ratio, unit: "px" },
    origin: "center",
  } satisfies BoundingBoxInput;
};

export default function ShaderEffect() {
  const [scales, setScales] = createStore(getScales());

  const onResize = throttle(() => setScales(getScales()), 64);

  onMount(() => {
    window.addEventListener("resize", onResize, { passive: true });
  });

  onCleanup(() => {
    window.removeEventListener("resize", onResize);
  });

  return (
    <Shader
      class={cx(
        "absolute inset-0 size-full transition-opacity duration-500",
        !hasFadedIn() && "starting:opacity-0",
      )}
      onReady={() => setHasFadedIn(true)}
      disableTelemetry
    >
      <Group>
        <ImageTexture
          absolute
          boundingBox={getCenteredBoundingBox(scales.cover)}
          objectFit="cover"
          url={background.src} // Background
        />
        <MeshGradient
          blendMode="overlay"
          count={4}
          // drift={
          //   isMotionSafe()
          //     ? {
          //         type: "auto-animate",
          //         mode: "ping-pong",
          //         outputMin: 0,
          //         outputMax: 0.1,
          //         speed: 0.1,
          //         easing: "sine",
          //       }
          //     : 0.5
          // }
          seed={20}
          smoothness={
            isMotionSafe()
              ? {
                  type: "auto-animate",
                  mode: "ping-pong",
                  outputMin: 1,
                  outputMax: 2,
                  speed: 0.1,
                }
              : 1.5
          }
          stops={[
            { color: "#041282", position: 0.1 },
            { color: "#fc7883", position: 0.35 },
            { color: "#fca864", position: 0.65 },
            { color: "#fdc2d8", position: 0.9 },
          ]}
          // swirl={
          //   isMotionSafe()
          //     ? {
          //         type: "auto-animate",
          //         mode: "ping-pong",
          //         outputMin: -0.1,
          //         outputMax: 0.1,
          //         speed: 0.1,
          //         easing: "sine",
          //       }
          //     : 0
          // }
          variation={1}
          // wrapping={
          //   isMotionSafe()
          //     ? {
          //         type: "auto-animate",
          //         mode: "ping-pong",
          //         outputMin: 0,
          //         outputMax: 0.05,
          //         speed: 0.1,
          //       }
          //     : 0.03
          // }
        />
        <ImageTexture
          boundingBox={getCenteredBoundingBox(scales.contain)}
          objectFit="contain"
          url={foreground.src}
        />
      </Group>
      <Group blendMode="overlay">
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
                  outputMin: 0.1,
                  outputMax: 0.65,
                  type: "auto-animate",
                  easing: "sine",
                  speed: 0.25,
                }
              : 0
          }
        />
      </Group>
    </Shader>
  );
}
