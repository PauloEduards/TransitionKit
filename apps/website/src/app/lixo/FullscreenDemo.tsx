// "use client";

// import { useEffect, useMemo } from "react";

// import {
//     AnimationSvg,
//     animations,
//     playAnimation,
//     type AnimationExecution,
// } from "@transition-system/core";

// interface FullscreenDemoProps {
//     request: AnimationExecution;
//     onFinish: () => void;
// }

// export default function FullscreenDemo({
//     request,
//     onFinish,
// }: FullscreenDemoProps) {
//     const refs = useMemo(
//         () => animations[request.animation].createRefs(),
//         [request.animation],
//     );

//     useEffect(() => {
//         const run = async () => {
//             await playAnimation(
//                 request.animation,
//                 refs,
//                 () => {},
//                 request.options,
//             );

//             onFinish();
//         };

//         void run();
//     }, [request, refs, onFinish]);

//     return (
//         <div className="transition-overlay">
//             <AnimationSvg
//                 animation={request.animation}
//                 refs={refs}
//                 options={request.options}
//             />
//         </div>
//     );
// }
