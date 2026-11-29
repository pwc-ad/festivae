import { throttle } from "es-toolkit";
import {
  Shader,
  BrushedMetal,
  DotGrid,
  Group,
  ImageTexture,
  LiquidMetal,
  MeshGradient,
  Satin,
  Text,
  SolidColor,
  DropShadow,
  Blur,
} from "shaders/solid";
import {
  createEffect,
  createResource,
  createSignal,
  createUniqueId,
  onCleanup,
  onMount,
  Show,
} from "solid-js";

import background from "../../../assets/background.png";
import foreground from "../../../assets/foreground.png";

import { isFirefox } from "../../../lib/runtime";
import { getFont } from "../../../lib/utils/css";
import { cx } from "class-variance-authority";
import type { BoundingBoxInput } from "shaders/core";
import { createStore } from "solid-js/store";
import isMotionSafe from "../primitives/motion-safe";

const [hasFadedIn, setHasFadedIn] = createSignal(false);

const imageWidth = 1080;
const imageHeight = 1440;
const smallSize = 576;
const textOffsetPx = -300;

const getWindowSize = () => ({
  height: window.innerHeight,
  width: window.innerWidth,
});

const baseDPR = window.devicePixelRatio;
const getScales = () => {
  const { width, height } = getWindowSize();
  const zoom = Math.round((window.devicePixelRatio / baseDPR) * 100) / 100;
  const ratios = [
    (width / imageWidth) * zoom,
    (height / imageHeight) * zoom,
  ] as const;

  return {
    contain: Math.min(...ratios),
    cover: Math.max(...ratios),
    isSmallWidth: width < smallSize * zoom,
    isSmallHeight: height < smallSize * zoom,
    zoom,
  } as const;
};

const getCenteredBoundingBox = (scale: number) => {
  return {
    width: { value: imageWidth * scale, unit: "px" },
    height: { value: imageHeight * scale, unit: "px" },
    origin: "center",
  } satisfies BoundingBoxInput;
};

export default function ShaderEffect() {
  const shadowMaskId = createUniqueId();
  const liquidMetalId = createUniqueId();
  const textId = createUniqueId();
  const luminanceId = createUniqueId();
  const turretRoad = getFont("--font-turret-road");
  const [fontsReady] = createResource(async () => {
    const fonts = await document.fonts.ready;
    return fonts.size > 0;
  });

  const [scales, setScales] = createStore(getScales());
  const [scroll, setScroll] = createSignal(window.scrollY);

  const onResize = throttle(() => {
    setScales(getScales());
  }, 48);
  const onScroll = () => {
    setScroll(window.scrollY);
  };

  const backgroundImageBoundingBox = () => getCenteredBoundingBox(scales.cover);
  const foregroundImageBoundingBox = () =>
    getCenteredBoundingBox(
      scales.isSmallWidth || scales.isSmallHeight
        ? scales.cover
        : scales.contain,
    );

  onMount(() => {
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
  });
  onCleanup(() => {
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onScroll);
  });

  // TODO fix
  const textOffset = () =>
    textOffsetPx * (scales.isSmallWidth ? 0.75 : 1) +
    (1 - scales.zoom) * textOffsetPx * scales.cover -
    scroll();

  createEffect(() => {
    if (fontsReady()) {
      setHasFadedIn(true);
    }
  });

  return (
    <Show when={fontsReady()} fallback={<p>FestivAE</p>}>
      <Shader
        class={cx(
          "absolute inset-0 size-full transition-opacity",
          !hasFadedIn() && "delay-300 starting:opacity-0",
        )}
        disableTelemetry
      >
        <Group>
          <ImageTexture
            boundingBox={backgroundImageBoundingBox()}
            url={background.src} // Background
          />
          <MeshGradient
            blendMode="overlay"
            count={4}
            drift={
              isMotionSafe()
                ? {
                    type: "auto-animate",
                    mode: "ping-pong",
                    outputMin: 0,
                    outputMax: 0.1,
                    speed: 0.1,
                    easing: "sine",
                  }
                : 0.5
            }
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
            swirl={
              isMotionSafe()
                ? {
                    type: "auto-animate",
                    mode: "ping-pong",
                    outputMin: -0.1,
                    outputMax: 0.1,
                    speed: 0.1,
                    easing: "sine",
                  }
                : 0
            }
            variation={1}
            wrapping={
              isMotionSafe()
                ? {
                    type: "auto-animate",
                    mode: "ping-pong",
                    outputMin: 0,
                    outputMax: 0.05,
                    speed: 0.1,
                  }
                : 0.03
            }
          />
          <ImageTexture
            boundingBox={foregroundImageBoundingBox()}
            url={foreground.src}
          />
        </Group>
        <Group blendMode="overlay">
          <BrushedMetal
            rotation={335}
            // scale={0.0139}
            scale={scales.cover * 0.025}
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

        <DropShadow color="#e5e5e5" distance={0} blur={2} intensity={0.04}>
          <Blur id={shadowMaskId} intensity={3}>
            <DropShadow
              id={luminanceId}
              color="white"
              distance={0}
              blur={2}
              intensity={1}
              cutout
            >
              <Text
                id={textId}
                // 0.125
                center={{
                  x: 0.5,
                  y: {
                    unit: "px",
                    value: textOffset(),
                  },
                }}
                fontFamily={turretRoad}
                fontSize={
                  ((scales.isSmallHeight ? scales.cover : scales.contain) / 4) *
                  scales.zoom
                }
                fontWeight={200}
                letterSpacing={0.045}
                lineHeight={1}
                textTransform="uppercase"
                text="FestivAE"
              />
            </DropShadow>

            <SolidColor color="#e5e5e5" maskSource={textId} maskType="alpha" />
            <SolidColor
              color="#e5e5e5"
              maskSource={luminanceId}
              maskType="alpha"
            />
          </Blur>
          {/*<BrightnessContrast brightness={0.4}/>*/}
          <LiquidMetal
            id={liquidMetalId}
            blendMode="overlay"
            center={{
              x: 0.5,
              y: { value: -45, unit: "%" },
            }}
            lightColor="#e5e5e5"
            darkColor="#141414"
            maskSource={shadowMaskId}
            ripple={8}
            scale={scales.contain * 1.7}
            speed={isMotionSafe() ? 2 : 0}
            maskType="luminance"
            turbulence={1.5}
            dispersion={0.1}
            // opacity={scroll() ? 0.1 : 1}
          />
          {!isFirefox && (
            <Satin
              blendMode="softLight"
              maskSource={liquidMetalId}
              color="ffffff"
              highlightColor="#e5e5e5"
              foldDepth={0.2}
              foldWidth={0.2}
              gloss={0.5}
              breeze={10}
              weave={0}
              foldCount={12}
              speed={isMotionSafe() ? 0.5 : 0}
            />
          )}
        </DropShadow>
      </Shader>
    </Show>
  );
}
