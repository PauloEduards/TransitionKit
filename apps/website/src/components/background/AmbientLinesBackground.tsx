// "use client";

// import {
//     useEffect,
//     useState,
// } from "react";

// import {
//     ambientLines,
//     stopAmbientLines,
// } from "@transition-system/core";

// export default function AmbientLinesBackground() {
//     const [refs] = useState(() =>
//         ambientLines.createRefs(),
//     );

//     useEffect(() => {
//         void ambientLines.play(
//             refs,
//             () => {},
//         );

//         return () => {
//             stopAmbientLines(refs);
//         };
//     }, [refs]);

//     return (
//         <div className="pointer-events-none absolute inset-0 overflow-hidden">
//             <ambientLines.Svg
//                 refs={refs}
//             />
//         </div>
//     );
// }
"use client";

import React, {
    useRef,
    useEffect,
    useCallback,
    useMemo,
} from "react";

import { gsap } from "gsap";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(InertiaPlugin);

type RGB = {
    r: number;
    g: number;
    b: number;
};

type ThrottledFunction<TArgs extends unknown[]> = (
    ...args: TArgs
) => void;

const throttle = <TArgs extends unknown[]>(
    func: ThrottledFunction<TArgs>,
    limit: number,
) => {
    let lastCall = 0;

    return (...args: TArgs) => {
        const now = performance.now();

        if (now - lastCall >= limit) {
            lastCall = now;
            func(...args);
        }
    };
};

interface Dot {
    cx: number;
    cy: number;
    xOffset: number;
    yOffset: number;
    _inertiaApplied: boolean;
}

export interface DotGridProps {
    dotSize?: number;
    gap?: number;
    baseColor?: string;
    activeColor?: string;
    proximity?: number;
    speedTrigger?: number;
    shockRadius?: number;
    shockStrength?: number;
    maxSpeed?: number;
    resistance?: number;
    returnDuration?: number;
    className?: string;
    style?: React.CSSProperties;
}

function hexToRgb(hex: string): RGB {
    const match = hex.match(
        /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i,
    );

    if (!match) {
        return {
            r: 0,
            g: 0,
            b: 0,
        };
    }

    return {
        r: parseInt(match[1], 16),
        g: parseInt(match[2], 16),
        b: parseInt(match[3], 16),
    };
}

const DotGrid: React.FC<DotGridProps> = ({
    dotSize = 3,
    gap = 20,
    baseColor = "#2F293A",
    activeColor = "#562cff",
    proximity = 100,
    speedTrigger = 100,
    shockRadius = 150,//click
    shockStrength = 3,
    maxSpeed = 5000,
    resistance = 500,
    returnDuration = 1,
    className = "",
    style,
}) => {
    const wrapperRef =
        useRef<HTMLDivElement>(null);

    const canvasRef =
        useRef<HTMLCanvasElement>(null);

    const dotsRef =
        useRef<Dot[]>([]);

    const pointerRef = useRef({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        speed: 0,
        lastTime: 0,
        lastX: 0,
        lastY: 0,
    });

    const baseRgb = useMemo(
        () => hexToRgb(baseColor),
        [baseColor],
    );

    const activeRgb = useMemo(
        () => hexToRgb(activeColor),
        [activeColor],
    );

    const circlePath = useMemo(() => {
        if (
            typeof window === "undefined" ||
            !window.Path2D
        ) {
            return null;
        }

        const path = new Path2D();

        path.arc(
            0,
            0,
            dotSize / 2,
            0,
            Math.PI * 2,
        );

        return path;
    }, [dotSize]);

    const buildGrid = useCallback(() => {
        const wrapper = wrapperRef.current;
        const canvas = canvasRef.current;

        if (!wrapper || !canvas) {
            return;
        }

        const {
            width,
            height,
        } = wrapper.getBoundingClientRect();

        const dpr =
            window.devicePixelRatio || 1;

        canvas.width =
            width * dpr;

        canvas.height =
            height * dpr;

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const context =
            canvas.getContext("2d");

        if (context) {
            context.setTransform(
                dpr,
                0,
                0,
                dpr,
                0,
                0,
            );
        }

        const cols = Math.floor(
            (width + gap) /
                (dotSize + gap),
        );

        const rows = Math.floor(
            (height + gap) /
                (dotSize + gap),
        );

        const cell = dotSize + gap;

        const gridWidth =
            cell * cols - gap;

        const gridHeight =
            cell * rows - gap;

        const extraX =
            width - gridWidth;

        const extraY =
            height - gridHeight;

        const startX =
            extraX / 2 +
            dotSize / 2;

        const startY =
            extraY / 2 +
            dotSize / 2;

        const dots: Dot[] = [];

        for (
            let y = 0;
            y < rows;
            y++
        ) {
            for (
                let x = 0;
                x < cols;
                x++
            ) {
                const cx =
                    startX + x * cell;

                const cy =
                    startY + y * cell;

                dots.push({
                    cx,
                    cy,
                    xOffset: 0,
                    yOffset: 0,
                    _inertiaApplied: false,
                });
            }
        }

        dotsRef.current = dots;
    }, [dotSize, gap]);

    /*
     * Draw
     */
    useEffect(() => {
        if (!circlePath) {
            return;
        }

        let rafId = 0;

        const proximitySquared =
            proximity * proximity;

        const draw = () => {
            const canvas =
                canvasRef.current;

            if (!canvas) {
                return;
            }

            const context =
                canvas.getContext("2d");

            if (!context) {
                return;
            }

            const {
                width,
                height,
            } =
                canvas.getBoundingClientRect();

            context.clearRect(
                0,
                0,
                width,
                height,
            );

            const {
                x: pointerX,
                y: pointerY,
            } = pointerRef.current;

            for (const dot of dotsRef.current) {
                const x =
                    dot.cx +
                    dot.xOffset;

                const y =
                    dot.cy +
                    dot.yOffset;

                const dx =
                    dot.cx - pointerX;

                const dy =
                    dot.cy - pointerY;

                const distanceSquared =
                    dx * dx +
                    dy * dy;

                let fillStyle =
                    baseColor;

                if (
                    distanceSquared <=
                    proximitySquared
                ) {
                    const distance =
                        Math.sqrt(
                            distanceSquared,
                        );

                    const t =
                        1 -
                        distance /
                            proximity;

                    const r =
                        Math.round(
                            baseRgb.r +
                                (activeRgb.r -
                                    baseRgb.r) *
                                    t,
                        );

                    const g =
                        Math.round(
                            baseRgb.g +
                                (activeRgb.g -
                                    baseRgb.g) *
                                    t,
                        );

                    const b =
                        Math.round(
                            baseRgb.b +
                                (activeRgb.b -
                                    baseRgb.b) *
                                    t,
                        );

                    fillStyle = `rgb(${r},${g},${b})`;
                }

                context.save();

                context.translate(
                    x,
                    y,
                );

                context.fillStyle =
                    fillStyle;

                context.fill(
                    circlePath,
                );

                context.restore();
            }

            rafId =
                requestAnimationFrame(
                    draw,
                );
        };

        draw();

        return () => {
            cancelAnimationFrame(
                rafId,
            );
        };
    }, [
        proximity,
        baseColor,
        activeRgb,
        baseRgb,
        circlePath,
    ]);

    /*
     * Build grid / resize
     */
    useEffect(() => {
    buildGrid();

    const wrapper =
        wrapperRef.current;

    if (!wrapper) {
        return;
    }

    const resizeObserver =
        new ResizeObserver(
            buildGrid,
        );

    resizeObserver.observe(wrapper);

    return () => {
        resizeObserver.disconnect();
    };
}, [buildGrid]);

    /*
     * Mouse / click interaction
     */
    useEffect(() => {
        const onMove = (
            event: MouseEvent,
        ) => {
            const now =
                performance.now();

            const pointer =
                pointerRef.current;

            const deltaTime =
                pointer.lastTime
                    ? now -
                      pointer.lastTime
                    : 16;

            const deltaX =
                event.clientX -
                pointer.lastX;

            const deltaY =
                event.clientY -
                pointer.lastY;

            let velocityX =
                (deltaX / deltaTime) *
                1000;

            let velocityY =
                (deltaY / deltaTime) *
                1000;

            let speed = Math.hypot(
                velocityX,
                velocityY,
            );

            if (
                speed > maxSpeed
            ) {
                const scale =
                    maxSpeed / speed;

                velocityX *= scale;
                velocityY *= scale;

                speed = maxSpeed;
            }

            pointer.lastTime = now;
            pointer.lastX =
                event.clientX;
            pointer.lastY =
                event.clientY;

            pointer.vx =
                velocityX;

            pointer.vy =
                velocityY;

            pointer.speed =
                speed;

            const canvas =
                canvasRef.current;

            if (!canvas) {
                return;
            }

            const rect =
                canvas.getBoundingClientRect();

            pointer.x =
                event.clientX -
                rect.left;

            pointer.y =
                event.clientY -
                rect.top;

            for (const dot of dotsRef.current) {
                const distance =
                    Math.hypot(
                        dot.cx -
                            pointer.x,
                        dot.cy -
                            pointer.y,
                    );

                if (
                    speed >
                        speedTrigger &&
                    distance <
                        proximity &&
                    !dot._inertiaApplied
                ) {
                    dot._inertiaApplied =
                        true;

                    gsap.killTweensOf(
                        dot,
                    );

                    const pushX =
                        dot.cx -
                        pointer.x +
                        velocityX *
                            0.005;

                    const pushY =
                        dot.cy -
                        pointer.y +
                        velocityY *
                            0.005;

                    gsap.to(dot, {
                        inertia: {
                            xOffset:
                                pushX,
                            yOffset:
                                pushY,
                            resistance,
                        },

                        onComplete: () => {
                            gsap.to(
                                dot,
                                {
                                    xOffset: 0,
                                    yOffset: 0,
                                    duration:
                                        returnDuration,
                                    ease: "elastic.out(1,0.75)",
                                },
                            );

                            dot._inertiaApplied =
                                false;
                        },
                    });
                }
            }
        };

        const onClick = (
            event: MouseEvent,
        ) => {
            const canvas =
                canvasRef.current;

            if (!canvas) {
                return;
            }

            const rect =
                canvas.getBoundingClientRect();

            const clickX =
                event.clientX -
                rect.left;

            const clickY =
                event.clientY -
                rect.top;

            for (const dot of dotsRef.current) {
                const distance =
                    Math.hypot(
                        dot.cx -
                            clickX,
                        dot.cy -
                            clickY,
                    );

                if (
                    distance <
                        shockRadius &&
                    !dot._inertiaApplied
                ) {
                    dot._inertiaApplied =
                        true;

                    gsap.killTweensOf(
                        dot,
                    );

                    const falloff =
                        Math.max(
                            0,
                            1 -
                                distance /
                                    shockRadius,
                        );

                    const pushX =
                        (dot.cx -
                            clickX) *
                        shockStrength *
                        falloff;

                    const pushY =
                        (dot.cy -
                            clickY) *
                        shockStrength *
                        falloff;

                    gsap.to(dot, {
                        inertia: {
                            xOffset:
                                pushX,
                            yOffset:
                                pushY,
                            resistance,
                        },

                        onComplete: () => {
                            gsap.to(
                                dot,
                                {
                                    xOffset: 0,
                                    yOffset: 0,
                                    duration:
                                        returnDuration,
                                    ease: "elastic.out(1,0.75)",
                                },
                            );

                            dot._inertiaApplied =
                                false;
                        },
                    });
                }
            }
        };

        const throttledMove =
            throttle(
                onMove,
                50,
            );

        window.addEventListener(
            "mousemove",
            throttledMove,
            {
                passive: true,
            },
        );

        window.addEventListener(
            "click",
            onClick,
        );

        return () => {
            window.removeEventListener(
                "mousemove",
                throttledMove,
            );

            window.removeEventListener(
                "click",
                onClick,
            );
        };
    }, [
        maxSpeed,
        speedTrigger,
        proximity,
        resistance,
        returnDuration,
        shockRadius,
        shockStrength,
    ]);

    return (
        <section
            className={`relative flex h-full w-full items-center justify-center p-4 ${className}`}
            style={style}
        >
            <div
                ref={wrapperRef}
                className="relative h-full w-full"
            >
                <canvas
                    ref={canvasRef}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                />
            </div>
        </section>
    );
};

export default DotGrid;