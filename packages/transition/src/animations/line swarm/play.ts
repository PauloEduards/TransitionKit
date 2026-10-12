// "use client";

// import gsap from "gsap";

// import type { TransitionRefs } from "../refs";
// import type { LegacyAnimationOptions } from "../types";

// export async function playLineSwarm(
//     refs: TransitionRefs,
//     onCovered: () => void,
//   options: LegacyAnimationOptions = {},
// ) {
//     const lines = refs.lines.current;

//     if (!lines.length) return;

//     const {
//         color1 = "#ff5a5f",
//         color2 = "#3c3c3c",
//         color3 = "#087e8b",
//     } = options;

//     const colors = [color1, color2, color3];

//     lines.forEach((line) => {
//         const thickness = gsap.utils.random(28, 42);
//         const yOffset = gsap.utils.random(-8, 8);

//         const color =
//             colors[Math.floor(Math.random() * colors.length)];

//         gsap.set(line, {
//             stroke: color,
//             strokeWidth: thickness,

//             x: gsap.utils.random(-2300, -1800),

//             scaleX: gsap.utils.random(0.05, 0.2),

//             transformOrigin: "left center",

//             y: yOffset,
//             opacity: 1,
//         });
//     });

//     return new Promise<void>((resolve) => {
//         const timeline = gsap.timeline({
//             onComplete: resolve,
//         });

//         timeline.to(lines, {
//             x: 0,
//             scaleX: 1.15,
//             duration: 1.2,
//             ease: "power2.inOut",

//             stagger: {
//                 each: 0.012,
//                 from: "random",
//             },

//             onComplete: onCovered,
//         });

//         timeline.to(
//             lines,
//             {
//                 x: 2600,
//                 duration: 1.2,
//                 ease: "power2.inOut",

//                 stagger: {
//                     each: 0.012,
//                     from: "random",
//                 },
//             },
//             "+=0.05",
//         );
//     });
// }
