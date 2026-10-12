// "use client";

// import { useEffect, useMemo } from "react";

// import {
//     animations,
//     createTransitionRefs,
//     type AnimationName,
// } from "@transition-system/core";

// interface TransitionFullscreenProps {
//     animation: AnimationName | null;

//     color1: string;
//     color2?: string;
//     color3?: string;

//     onFinish: () => void;
// }

// export default function TransitionFullscreen({
//     animation,
//     color1,
//     color2,
//     color3,
//     onFinish,
// }: TransitionFullscreenProps) {
//     const transition = useMemo(() => {
//         if (!animation) return null;

//         return animations[animation];
//     }, [animation]);

//     const refs = useMemo(() => {
//         if (!animation) return null;

//         return createTransitionRefs();
//     }, [animation]);

//     useEffect(() => {
//         if (!transition || !refs) return;

//         const run = async () => {
//             await transition.play(
//                 refs,
//                 () => {},{

//                     color1,
//                     color2,
//                     color3,
//                 }
//             );

//             onFinish();
//         };

//         void run();
//     }, [
//         transition,
//         refs,
//         color1,
//         color2,
//         color3,
//         onFinish,
//     ]);

//     if (!transition || !refs) {
//         return null;
//     }

//     const Svg = transition.Svg;

//     return (
//         <div className="fixed inset-0 z-[9999] h-screen w-screen overflow-hidden bg-transparent pointer-events-none">
//             <Svg refs={refs} />
//         </div>
//     );
// }