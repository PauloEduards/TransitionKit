"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

import { defineTransition } from "../runtime/defineTransition";
import type { TransitionDefinition, TransitionViewProps } from "../runtime/types";
import { fragmentFor, VERTEX } from "./glsl";
import {
    createShaderStage,
    drawingSize,
    isWebGL2Supported,
    resolveColors,
    type ShaderStage,
} from "./stage";

export type ShaderOptions = {
    /** [first layer, layer that covers the page]: any CSS color, var(--brand) included. */
    colors?: [string, string];
    /** "color" covers with colors[1]; "image" covers with the photo once it loads. */
    fill?: "color" | "image";
    /** Photo URL for fill "image". Same origin, or served with CORS. */
    image?: string;
    /** Seconds for each half (cover, reveal). */
    duration?: number;
    /** Delay of the second layer, 0–0.6 of the half. */
    layerDelay?: number;
    /** Extra edge blur while moving, 0–2. */
    softness?: number;
};

export type ShaderTransitionConfig = {
    name: string;
    defaults: Required<ShaderOptions>;
    /** GLSL source defining `float shape(vec2 uv, float q, float layer)`. See glsl.ts. */
    shape: string;
    /** GSAP ease for both halves. Default "power4.inOut". */
    ease?: string;
    /** Shadow just outside the top layer's edge while it moves, 0–1. Default 0 (none). */
    shadow?: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * One stage per canvas. React StrictMode mounts, cleans up and mounts again on the same
 * canvas, so `build` reuses a live stage and the View only disposes once the canvas has
 * really left the document.
 */
const stages = new WeakMap<HTMLCanvasElement, ShaderStage>();

function disposeStage(canvas: HTMLCanvasElement): void {
    stages.get(canvas)?.dispose();
    stages.delete(canvas);
}

function ShaderCanvas({ width, height }: TransitionViewProps<ShaderOptions>) {
    const ref = useRef<HTMLCanvasElement>(null);
    // Once per mount: a later device pixel ratio change (zoom, another monitor) would resize,
    // and so clear, the canvas while it covers the page.
    const [size] = useState(() => drawingSize(width, height, window.devicePixelRatio || 1));

    useEffect(() => {
        const canvas = ref.current;
        return () => {
            // React removes the canvas before this runs on a real unmount; a StrictMode
            // re-run keeps it in the document, and its stage must survive.
            queueMicrotask(() => {
                if (canvas && !canvas.isConnected) disposeStage(canvas);
            });
        };
    }, []);

    return (
        <canvas
            ref={ref}
            data-tmk-shader=""
            aria-hidden="true"
            width={size.width}
            height={size.height}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
        />
    );
}

export function defineShaderTransition(
    config: ShaderTransitionConfig,
): TransitionDefinition<ShaderOptions> {
    const { name, defaults, ease = "power4.inOut", shadow = 0 } = config;
    const fragment = fragmentFor(config.shape);

    return defineTransition<ShaderOptions>({
        name,
        defaults,
        View: ShaderCanvas,
        supported: isWebGL2Supported,
        coverColor: (options) => options.colors[1],

        build({ root, width, height, origin, direction }, options) {
            const canvas = root.querySelector<HTMLCanvasElement>("canvas[data-tmk-shader]");
            if (!canvas) throw new Error(`[TransMotionKit] ${name}: shader canvas not found`);

            let stage = stages.get(canvas);
            if (!stage) {
                stage = createShaderStage(canvas, fragment, VERTEX);
                stages.set(canvas, stage);
            }
            const live = stage;

            // Constant for the whole transition: sent once, not per frame.
            const [colorA, colorB] = resolveColors(options.colors, root);
            live.setUniforms({
                uRes: [canvas.width, canvas.height],
                uOrigin: [origin.x / width, origin.y / height],
                uDirection: direction === "back" ? -1 : 1,
                uColorA: colorA,
                uColorB: colorB,
                uLag: clamp(options.layerDelay, 0, 0.6),
                uSoft: clamp(options.softness, 0, 2),
                uFill: 0,
                uImageScale: [1, 1],
                uShadow: clamp(shadow, 0, 1),
            });

            // The photo never delays the transition: color fill until it loads, or for good.
            if (options.fill === "image" && options.image) {
                const image = new Image();
                image.crossOrigin = "anonymous";
                const upload = () => {
                    if (stages.get(canvas) !== live) return; // disposed meanwhile
                    if (live.setImage(image)) live.setUniforms({ uFill: 1 });
                };
                image.src = options.image;
                // Decoding off the main thread first keeps a large photo from stalling a frame
                // when it is uploaded. A failed load or decode keeps the color fill.
                if (typeof image.decode === "function") image.decode().then(upload, () => {});
                else image.onload = upload;
            }

            // Frames are drawn only here, in GSAP's onUpdate: no animation loop of our own.
            const half = (phase: 0 | 1) => {
                const proxy = { p: 0 };
                // Time continues from the end of the cover, so noise does not jump.
                const startTime = phase * options.duration;
                const timeline = gsap.timeline({ paused: true });
                timeline.to(proxy, {
                    p: 1,
                    duration: options.duration,
                    ease,
                    onUpdate: () => {
                        live.setUniforms({
                            uProgress: proxy.p,
                            uPhase: phase,
                            uTime: startTime + timeline.time(),
                        });
                        live.draw();
                    },
                });
                return timeline;
            };

            return { cover: half(0).addLabel("covered"), reveal: half(1) };
        },
    });
}
