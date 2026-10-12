// "use client";

// import gsap from "gsap";
// import type { TransitionRefs } from "../refs";
// import type { LegacyAnimationOptions } from "../types";

// export async function playDraw2(
//   refs: TransitionRefs,
//   onCovered: () => void,
//   options: LegacyAnimationOptions = {},
// ) {
//   const { color1 = "#001512" } = options;

//   const path = refs.path.current;

//   if (!path) return;

//   const length = path.getTotalLength();

//   gsap.set(path, {
//     strokeDasharray: length,
//     strokeDashoffset: length,
//     strokeWidth: 0,
//     opacity: 1,
//     stroke: color1,
//   });

//   return new Promise<void>((resolve) => {
//     gsap
//       .timeline({
//         onComplete: resolve,
//       })

//       .to(path, {
//         strokeDashoffset: 0,
//         strokeWidth: 100,
//         duration: 0.5,
//         ease: "power2.Out",
//         onComplete: onCovered,
//       })
//       .to(path, {
//         strokeWidth: 2000,
//         duration: 0.3,
//       })
//       .to(path, {
//         strokeWidth: 100,
//         duration: 0.3,
//       })

//       .to(path, {
//         strokeDashoffset: length,
//         strokeWidth: 0,
//         duration: 0.5,
//         ease: "power2.inOut",
//       },"0.5>");
//   });
// }
