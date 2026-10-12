// "use client";

// import { useRef } from "react";

// import {
//     animations,
//     createTransitionRefs,
//     type AnimationName,
// } from "@transition-system/core";

// interface TransitionPreviewProps {
//     animation: AnimationName;
//     color1: string;
//     color2?: string;
//     color3?: string;
// }

// export default function TransitionPreview({
//     animation,
//     color1,
//     color2,
//     color3,
// }: TransitionPreviewProps) {
//     const transition = animations[animation];

//     const refs = useRef(createTransitionRefs());

//     const Svg = transition.Svg;

//     const isPlaying = useRef(false);

//     const handleMouseEnter = async () => {
//         if (isPlaying.current) return;

//         isPlaying.current = true;

//         try {
//             await transition.play(
//                 refs.current,
//                 () => {},
//                 color1,
//                 color2,
//                 color3,
//             );
//         } finally {
//             isPlaying.current = false;
//         }
//     };

//     return (
//         <div
//             className="absolute inset-0 overflow-hidden"
//             onMouseEnter={handleMouseEnter}
//         >
//             <Svg
//                 refs={refs.current}
//                 preview
//             />
//         </div>
//     );
// }