// "use client";

// import { useState } from "react";

// import type {
//     LegacyAnimationOptions,
// } from "@transition-system/core";

// import type { LegacyTransitionCatalogItem } from "@/data/transitionCatalog";

// interface TransitionFiltersProps {
//     selectedAnimation: LegacyTransitionCatalogItem | null;
//     config: LegacyAnimationOptions;
//     onConfigChange: (updates: Partial<LegacyAnimationOptions>) => void;
//     type: string;
//     setType: (type: string) => void;
// }

// type ColorSlot = "color1" | "color2" | "color3" | null;

// const predefinedColors = [
//     "#009BCA",
//     "#8B5CF6",
//     "#9A031E",
//     "#F97316",
//     "#EAB308",
//     "#22C55E",
//     "#06B6D4",
//     "#3B82F6",
//     "#EC4899",
//     "#EF4444",
//     "#A855F7",
//     "#14B8A6",
// ];

// const categories = [
//     {
//         id: "all",
//         label: "Todas",
//     },
//     {
//         id: "draw",
//         label: "Draw",
//     },
//     {
//         id: "circle",
//         label: "Circle",
//     },
//     {
//         id: "lines",
//         label: "Lines",
//     },
// ] as const;

// export default function TransitionFilters({
//     selectedAnimation,
//     config,
//     onConfigChange,
//     type,
//     setType,
// }: TransitionFiltersProps) {
//     const [activeColor, setActiveColor] =
//         useState<ColorSlot>(null);

//     const setColor = (
//         slot: Exclude<ColorSlot, null>,
//         value: string,
//     ) => {
//         onConfigChange({ [slot]: value });
//     };

//     const availableColors = selectedAnimation?.controls.colors?.available ?? 3;

//     return (
//         <aside className="w-full rounded-2xl border border-white/10 bg-zinc-900 p-5">
//             <h2 className="text-lg font-semibold text-white">
//                 Filtros
//             </h2>

//             {/* CORES */}
//             <div className="mt-8">
//                 <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
//                     Cores {selectedAnimation ? "da animação" : "da demonstração"}
//                 </p>

//                 <div className="mt-4 flex gap-3">
//                     {(
//                         [
//                             ["color1", "1"],
//                             ["color2", "2"],
//                             ["color3", "3"],
//                         ] as const
//                     ).map(([slot, label]) => {
//                         if (availableColors < parseInt(label)) {
//                             return null;
//                         }

//                         const active = activeColor === slot;

//                         return (
//                             <button
//                                 key={slot}
//                                 type="button"
//                                 onClick={() =>
//                                     setActiveColor(
//                                         active ? null : slot
//                                     )
//                                 }
//                                 className={`
//                                     relative
//                                     h-11
//                                     w-11
//                                     rounded-full
//                                     border-2
//                                     transition
//                                     duration-200
//                                     ${active
//                                         ? "scale-110 border-white"
//                                         : "border-transparent hover:scale-105"
//                                     }
//                                 `}
//                                 style={{
//                                     backgroundColor:
//                                         config[slot],
//                                 }}
//                                 aria-label={`Editar cor ${label}`}
//                             >
//                                 <span className="
//                                     absolute
//                                     -bottom-1
//                                     -right-1
//                                     flex
//                                     h-4
//                                     w-4
//                                     items-center
//                                     justify-center
//                                     rounded-full
//                                     border
//                                     border-zinc-900
//                                     bg-white
//                                     text-[9px]
//                                     font-bold
//                                     text-zinc-900
//                                 ">
//                                     {label}
//                                 </span>
//                             </button>
//                         );
//                     })}
//                 </div>

//                 {activeColor && (
//                     <div className="mt-4 rounded-xl border border-white/10 bg-zinc-950 p-4">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm font-medium text-white">
//                                     Cor {activeColor.replace(
//                                         "color",
//                                         "",
//                                     )}
//                                 </p>

//                                 <p className="mt-1 text-xs text-zinc-500">
//                                     Escolha uma cor para esta
//                                     animação.
//                                 </p>
//                             </div>

//                             <div
//                                 className="h-8 w-8 rounded-full border border-white/10"
//                                 style={{
//                                     backgroundColor:
//                                         config[activeColor],
//                                 }}
//                             />
//                         </div>

//                         {/* PALETA */}
//                         <div className="mt-4">
//                             <p className="text-xs text-zinc-500">
//                                 Predefinidas
//                             </p>

//                             <div className="mt-3 grid grid-cols-6 gap-2">
//                                 {predefinedColors.map(
//                                     (color) => (
//                                         <button
//                                             key={color}
//                                             type="button"
//                                             onClick={() =>
//                                                 setColor(
//                                                     activeColor,
//                                                     color,
//                                                 )
//                                             }
//                                             className={`
//                                                 aspect-square
//                                                 rounded-lg
//                                                 border
//                                                 transition
//                                                 hover:scale-110
//                                                 ${config[
//                                                     activeColor
//                                                 ] === color
//                                                     ? "border-white ring-2 ring-white/20"
//                                                     : "border-transparent"
//                                                 }
//                                             `}
//                                             style={{
//                                                 backgroundColor:
//                                                     color,
//                                             }}
//                                             aria-label={`Selecionar ${color}`}
//                                         />
//                                     ),
//                                 )}
//                             </div>
//                         </div>

//                         {/* COLOR PICKER */}
//                         <div className="mt-5">
//                             <p className="text-xs text-zinc-500">
//                                 Personalizada
//                             </p>

//                             <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-zinc-900 px-3 py-3">
//                                 <input
//                                     type="color"
//                                     value={
//                                         config[
//                                         activeColor
//                                         ]
//                                     }
//                                     onChange={(event) =>
//                                         setColor(
//                                             activeColor,
//                                             event.target.value,
//                                         )
//                                     }
//                                     className="h-10 w-10 cursor-pointer overflow-hidden rounded-lg border-0 bg-transparent p-0"
//                                 />

//                                 <div>
//                                     <p className="text-sm text-white">
//                                         Escolher cor
//                                     </p>

//                                     <p className="text-xs uppercase text-zinc-500">
//                                         {
//                                             config[
//                                             activeColor
//                                             ]
//                                         }
//                                     </p>
//                                 </div>
//                             </label>
//                         </div>
//                     </div>
//                 )}
//             </div>

//             {/* CONTROLES ESPECÍFICOS DA ANIMAÇÃO */}
//             {selectedAnimation && (
//                 <div className="mt-8">
//                     <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
//                         Controles
//                     </p>

//                     {selectedAnimation.controls.quantity && (
//                         <div className="mt-4">
//                             <label className="flex items-center justify-between w-full">
//                                 <span className="text-sm font-medium text-white">
//                                     Quantidade
//                                 </span>
//                                 <input
//                                     type="number"
//                                     min={selectedAnimation.controls.quantity.min ?? 1}
//                                     max={selectedAnimation.controls.quantity.max ?? 500}
//                                     className="text-sm text-zinc-400 bg-transparent border border-zinc-700 rounded px-2 py-1 text-right w-16"
//                                     value={config.quantity ?? selectedAnimation.controls.quantity.default}
//                                     onChange={(e) => {
//                                         onConfigChange({
//                                             quantity: parseInt(e.target.value),
//                                         })
//                                     }}
//                                 />
//                             </label>
//                             <input
//                                 type="range"
//                                 min={selectedAnimation.controls.quantity.min ?? 1}
//                                 max={selectedAnimation.controls.quantity.rangeMax ?? 50}
//                                 value={Math.min(config.quantity ?? selectedAnimation.controls.quantity.default, selectedAnimation.controls.quantity.rangeMax ?? 50)}
//                                 onChange={(e) =>
//                                     onConfigChange({
//                                         quantity: parseInt(e.target.value),
//                                     })
//                                 }
//                                 className="mt-2 w-full accent-white"
//                             />
//                         </div>
//                     )}

//                     {selectedAnimation.controls.direction && (
//                         <div className="mt-4">
//                             <p className="text-sm font-medium text-white mb-2">
//                                 Direção
//                             </p>
//                             <div className="flex gap-2">
//                                 {(["left", "right"] as const).map((dir) => (
//                                     <button
//                                         key={dir}
//                                         type="button"
//                                         onClick={() =>
//                                             onConfigChange({ direction: dir })
//                                         }
//                                         className={`
//                                             flex-1
//                                             rounded-lg
//                                             px-3
//                                             py-2
//                                             text-sm
//                                             font-medium
//                                             transition
//                                             capitalize
//                                             ${(config.direction ?? selectedAnimation.controls.direction?.default) === dir
//                                                 ? "bg-white text-zinc-950"
//                                                 : "bg-white/5 text-zinc-400 hover:bg-white/10"
//                                             }
//                                         `}
//                                     >
//                                         {dir}
//                                     </button>
//                                 ))}
//                             </div>

//                         </div>
//                     )}

//                     {selectedAnimation.controls.stagger && (
//                         <div className="mt-4">
//                             <p className="text-sm font-medium text-white mb-2">
//                                 Stagger Entry
//                             </p>
//                             <div className="flex gap-2 flex-wrap">
//                                 {(["start", "end", "random", "edges", "center"] as const).map((stag) => (
//                                     <button
//                                         key={stag}
//                                         type="button"
//                                         onClick={() =>
//                                             onConfigChange({ staggerEntry: stag })
//                                         }
//                                         className={`
//                                             flex-1
//                                             rounded-lg
//                                             px-3
//                                             py-2
//                                             text-sm
//                                             font-medium
//                                             transition
//                                             capitalize
//                                             ${(config.staggerEntry ?? selectedAnimation.controls.stagger?.default) === stag
//                                                 ? "bg-white text-zinc-950"
//                                                 : "bg-white/5 text-zinc-400 hover:bg-white/10"
//                                             }
//                                         `}
//                                     >
//                                         {stag}
//                                     </button>
//                                 ))}
//                             </div>



//                             <p className="text-sm font-medium text-white mb-2">
//                                 Stagger Exit
//                             </p>
//                             <div className="flex gap-2 flex-wrap">
//                                 {(["start", "end", "random", "edges", "center"] as const).map((stag) => (
//                                     <button
//                                         key={stag}
//                                         type="button"
//                                         onClick={() =>
//                                             onConfigChange({ staggerExit: stag })
//                                         }
//                                         className={`
//                                             flex-1
//                                             rounded-lg
//                                             px-3
//                                             py-2
//                                             text-sm
//                                             font-medium
//                                             transition
//                                             capitalize
//                                             ${(config.staggerExit ?? selectedAnimation.controls.stagger?.default) === stag
//                                                 ? "bg-white text-zinc-950"
//                                                 : "bg-white/5 text-zinc-400 hover:bg-white/10"
//                                             }
//                                         `}
//                                     >
//                                         {stag}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>

//                     )}
//                 </div>
//             )}

//             {/* TIPO */}
//             <div className="mt-8">
//                 <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
//                     Tipo
//                 </p>

//                 <div className="mt-3 flex flex-col gap-1">
//                     {categories.map((category) => {
//                         const active = category.id === type;

//                         return (
//                             <button
//                                 key={category.id}
//                                 type="button"
//                                 onClick={() =>
//                                     setType(category.id)
//                                 }
//                                 className={`
//                                     w-full
//                                     rounded-lg
//                                     px-3
//                                     py-2.5
//                                     text-left
//                                     text-sm
//                                     font-medium
//                                     transition
//                                     ${active
//                                         ? "bg-white text-zinc-950"
//                                         : "text-zinc-400 hover:bg-white/5 hover:text-white"
//                                     }
//                                 `}
//                             >
//                                 {category.label}
//                             </button>
//                         );
//                     })}
//                 </div>
//             </div>
//         </aside>
//     );
// }
