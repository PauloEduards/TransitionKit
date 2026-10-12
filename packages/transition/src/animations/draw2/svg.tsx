// "use client";

// import type { TransitionRefs } from "../refs";


// type Props = {
//     refs: TransitionRefs;
//     preview?: boolean;
// }

// export function Draw2Svg({ 
//     refs,
//     preview = false,
//  }: Props) {
//     return (
//         <svg
//             className={
//                 preview
//                     ? "absolute inset-0 block h-full w-full"
//                     : "absolute left-1/2 top-0 block -translate-x-1/2"
//             }
//             style={
//                 preview
//                     ? undefined
//                     : {
//                           width: "103vw",
//                           height: "100vh",
//                           zIndex: 9999,
//                       }
//             }
//             viewBox="0 0 2130 1077" 
//             fill="none" 
//             xmlns="http://www.w3.org/2000/svg">
//             <path
//                 ref={refs.path}
//                 d="M15.0029 226C130.003 449 630.69 -145.386 732.503 84.6137C844.928 338.587 -51.7256 268.113 139.503 559.114C347.488 875.613 1121 -231.887 1351 66.6131C1623.05 419.679 -261.83 608.814 180.503 1008.61C518.503 1314.11 1688.4 -327.44 1948 113.113C2134.5 429.613 452.003 695.613 732.503 1008.61C1014.5 1323.28 1783.37 113.113 1969.5 462.114C2109.5 724.613 1110 739.113 1351 1008.61C1544.55 1225.05 2043 560.5 2115 819.5"
//                 stroke="black"
//                 strokeWidth="30"
//                 strokeLinecap="round" 
//                 opacity={0}    
//             />
//         </svg>
       



//     );
// };