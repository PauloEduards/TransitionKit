// "use client";

// import { useState } from "react";

// import type { AnimationMetadata } from "@transition-system/core";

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
//     { id: "all", label: "Todas" },
//     { id: "draw", label: "Draw" },
//     { id: "circle", label: "Circle" },
//     { id: "lines", label: "Lines" },
// ] as const;

// type ModuleTransitionFiltersProps<TOptions extends object> = {
//     metadata: AnimationMetadata<TOptions>;
//     overrides: TOptions;
//     resolvedOptions: TOptions;
//     onOverridesChange: (options: TOptions) => void;
//     type: string;
//     setType: (type: string) => void;
// };

// export default function ModuleTransitionFilters<TOptions extends object>({
//     metadata,
//     overrides,
//     resolvedOptions,
//     onOverridesChange,
//     type,
//     setType,
// }: ModuleTransitionFiltersProps<TOptions>) {
//     const [activeColor, setActiveColor] = useState<string | null>(null);

//     return (
//         <aside className="w-full rounded-2xl border border-white/10 bg-zinc-900 p-5">
//             <h2 className="text-lg font-semibold text-white">
//                 Filtros
//             </h2>

//             <div className="mt-8">
//                 <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
//                     Controles da animação
//                 </p>

//                 <div className="mt-4 space-y-2">
//                     {metadata.controls.map((control) => {
//                         if (control.type === "color") {
//                             const color = control.getValue(resolvedOptions);
//                             const isActive = activeColor === control.key;

//                             if (!color) return null;

//                             return (
//                                 <div key={control.key}>
//                                     <button
//                                         type="button"
//                                         onClick={() =>
//                                             setActiveColor(
//                                                 isActive
//                                                     ? null
//                                                     : control.key,
//                                             )
//                                         }
//                                         className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-zinc-950 p-3 text-left transition hover:border-white/20"
//                                     >
//                                         <span className="text-sm font-medium text-white">
//                                             {control.label}
//                                         </span>

//                                         <span
//                                             className="h-8 w-8 rounded-full border border-white/10"
//                                             style={{ backgroundColor: color }}
//                                         />
//                                     </button>

//                                     {isActive && (
//                                         <div className="mt-1 rounded-xl border border-white/10 bg-zinc-950 p-4">
//                                             <div className="grid grid-cols-6 gap-2">
//                                                 {predefinedColors.map((value) => (
//                                                     <button
//                                                         key={value}
//                                                         type="button"
//                                                         onClick={() =>
//                                                             onOverridesChange(
//                                                                 control.setValue(
//                                                                     overrides,
//                                                                     value,
//                                                                 ),
//                                                             )
//                                                         }
//                                                         className={`aspect-square rounded-lg border transition hover:scale-110 ${color === value
//                                                             ? "border-white ring-2 ring-white/20"
//                                                             : "border-transparent"
//                                                             }`}
//                                                         style={{
//                                                             backgroundColor: value,
//                                                         }}
//                                                         aria-label={`Selecionar ${value}`}
//                                                     />
//                                                 ))}
//                                             </div>

//                                             <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-zinc-900 px-3 py-3">
//                                                 <input
//                                                     type="color"
//                                                     value={color}
//                                                     onChange={(event) =>
//                                                         onOverridesChange(
//                                                             control.setValue(
//                                                                 overrides,
//                                                                 event.target.value,
//                                                             ),
//                                                         )
//                                                     }
//                                                     className="h-10 w-10 cursor-pointer overflow-hidden rounded-lg border-0 bg-transparent p-0"
//                                                 />
//                                                 <span className="text-sm text-white">
//                                                     Escolher cor
//                                                 </span>
//                                             </label>
//                                         </div>
//                                     )}
//                                 </div>
//                             );
//                         }

//                         if (control.type === "toggle") {
//                             const value =
//                                 control.getValue(resolvedOptions) ?? false;

//                             return (
//                                 <div
//                                     key={control.key}
//                                     className="flex items-center justify-between gap-4"
//                                 >
//                                     <span className="text-sm font-medium text-white">
//                                         {control.label}
//                                     </span>

//                                     <button
//                                         type="button"
//                                         role="switch"
//                                         aria-checked={value}
//                                         onClick={() =>
//                                             onOverridesChange(
//                                                 control.setValue(
//                                                     overrides,
//                                                     !value,
//                                                 ),
//                                             )
//                                         }
//                                         className={`
//                                             relative
//                                             h-6
//                                             w-11
//                                             rounded-full
//                                             transition-colors
//                                             ${value
//                                                 ? "bg-white"
//                                                 : "bg-zinc-700"
//                                             }
//                                         `}
//                                     >
//                                         <span
//                                             className={`
//                                                 absolute
//                                                 top-1
//                                                 h-4
//                                                 w-4
//                                                 rounded-full
//                                                 transition-transform
//                                                 ${value
//                                                     ? "translate-x-0 bg-zinc-950"
//                                                     : "-translate-x-4 bg-zinc-400"
//                                                 }
//                                             `}
//                                         />
//                                     </button>
//                                 </div>
//                             );
//                         }

//                         if (control.type === "number") {
//                             const value = control.getValue(resolvedOptions);

//                             if (value === undefined) return null;

//                             return (
//                                 <label
//                                     key={control.key}
//                                     className="block"
//                                 >
//                                     <span className="text-sm font-medium text-white">
//                                         {control.label}
//                                     </span>
//                                     <input
//                                         type="number"
//                                         min={control.min}
//                                         max={control.max}
//                                         value={value}
//                                         onChange={(event) => {
//                                             const nextValue = Number(
//                                                 event.target.value,
//                                             );

//                                             if (!Number.isFinite(nextValue)) {
//                                                 return;
//                                             }

//                                             onOverridesChange(
//                                                 control.setValue(
//                                                     overrides,
//                                                     nextValue,
//                                                 ),
//                                             );
//                                         }}
//                                         className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
//                                     />
//                                 </label>
//                             );
//                         }

//                         const value = control.getValue(resolvedOptions);

//                         return (
//                             <label
//                                 key={control.key}
//                                 className="block"
//                             >
//                                 <span className="text-sm font-medium text-white">
//                                     {control.label}
//                                 </span>
//                                 <select
//                                     value={value}
//                                     onChange={(event) =>
//                                         onOverridesChange(
//                                             control.setValue(
//                                                 overrides,
//                                                 event.target.value,
//                                             ),
//                                         )
//                                     }
//                                     className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
//                                 >
//                                     {control.options.map((option) => (
//                                         <option
//                                             key={option.value}
//                                             value={option.value}
//                                         >
//                                             {option.label}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </label>
//                         );
//                     })}
//                 </div>
//             </div>

//             <div className="mt-8">
//                 <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
//                     Tipo
//                 </p>

//                 <div className="mt-3 flex flex-col gap-1">
//                     {categories.map((category) => {
//                         const isActive = category.id === type;

//                         return (
//                             <button
//                                 key={category.id}
//                                 type="button"
//                                 onClick={() => setType(category.id)}
//                                 className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${isActive
//                                     ? "bg-white text-zinc-950"
//                                     : "text-zinc-400 hover:bg-white/5 hover:text-white"
//                                     }`}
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
