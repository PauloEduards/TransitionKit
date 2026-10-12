"use client";

import { useEffect, useRef } from "react";

type Props = {
    /** Distance between dot centers, px. */
    gap?: number;
    dotSize?: number;
    /** Radius around the pointer where dots light up, px. */
    proximity?: number;
    className?: string;
};

type RGB = [number, number, number];

const BUCKETS = 4;

/** Reads a design token; missing tokens (e.g. in tests) read as black. */
function readToken(name: string): RGB {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value ? toRgb(value) : [0, 0, 0];
}

function toRgb(hex: string): RGB {
    const value = hex.replace("#", "");
    const full = value.length === 3 ? [...value].map((c) => c + c).join("") : value;
    const int = Number.parseInt(full, 16);
    return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

const mix = (a: RGB, b: RGB, t: number) =>
    `rgb(${a.map((channel, i) => Math.round(channel + (b[i] - channel) * t)).join(",")})`;

/**
 * Interactive dot field. Idle cost is zero: it draws once, then redraws only
 * in one animation frame per pointer movement near it, and never while off
 * screen or with reduced motion.
 */
export function DotGrid({ gap = 24, dotSize = 2, proximity = 140, className }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext("2d");
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const base = readToken("--color-border");
        const active = readToken("--color-accent");

        let rect = canvas.getBoundingClientRect();
        let dots: Array<[number, number]> = [];
        let pointer: { x: number; y: number } | null = null;
        let frame = 0;
        let visible = true;

        const layout = () => {
            rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(rect.width * dpr);
            canvas.height = Math.round(rect.height * dpr);
            context?.setTransform(dpr, 0, 0, dpr, 0, 0);

            dots = [];
            const offsetX = (rect.width % gap) / 2;
            const offsetY = (rect.height % gap) / 2;
            for (let y = offsetY; y <= rect.height; y += gap) {
                for (let x = offsetX; x <= rect.width; x += gap) dots.push([x, y]);
            }
        };

        const draw = () => {
            frame = 0;
            if (!context) return;

            context.clearRect(0, 0, rect.width, rect.height);
            // One path per color: base dots plus a few glow intensity buckets.
            const paths = Array.from({ length: BUCKETS + 1 }, () => new Path2D());
            const radius = dotSize / 2;

            for (const [x, y] of dots) {
                let bucket = 0;
                if (pointer) {
                    const distance = Math.hypot(x - pointer.x, y - pointer.y);
                    if (distance < proximity) bucket = Math.ceil((1 - distance / proximity) * BUCKETS);
                }
                paths[bucket].moveTo(x + radius, y);
                paths[bucket].arc(x, y, radius, 0, Math.PI * 2);
            }

            paths.forEach((path, bucket) => {
                context.fillStyle = mix(base, active, bucket / BUCKETS);
                context.fill(path);
            });
        };

        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(draw);
        };

        layout();
        draw();

        const resizeObserver =
            typeof ResizeObserver === "undefined"
                ? null
                : new ResizeObserver(() => {
                      layout();
                      draw();
                  });
        resizeObserver?.observe(canvas);

        if (reduce) {
            return () => resizeObserver?.disconnect();
        }

        const intersection =
            typeof IntersectionObserver === "undefined"
                ? null
                : new IntersectionObserver(([entry]) => {
                      visible = entry.isIntersecting;
                  });
        intersection?.observe(canvas);

        const onMove = (event: PointerEvent | MouseEvent) => {
            if (!visible) return;
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const near =
                x > -proximity && y > -proximity && x < rect.width + proximity && y < rect.height + proximity;

            // Redraw while near, plus once more on the way out to clear the glow.
            if (near || pointer) {
                pointer = near ? { x, y } : null;
                schedule();
            }
        };

        const onScroll = () => {
            rect = canvas.getBoundingClientRect();
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("scroll", onScroll);
            resizeObserver?.disconnect();
            intersection?.disconnect();
            if (frame) cancelAnimationFrame(frame);
        };
    }, [gap, dotSize, proximity]);

    return <canvas ref={canvasRef} aria-hidden="true" className={className ?? "absolute inset-0 h-full w-full"} />;
}
