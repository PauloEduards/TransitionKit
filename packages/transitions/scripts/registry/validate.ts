import type { TransitionMeta } from "../../meta/defineMeta";
import { getOptionValue } from "../../meta/optionPath";
import type { AnyTransition } from "../../runtime/types";

const isAligned = (value: number, min: number, step: number) => {
    const steps = (value - min) / step;
    return Math.abs(steps - Math.round(steps)) < 1e-9;
};

/** Returns human-readable problems; an empty array means the transition is valid. */
export function validateTransition(folder: string, def: AnyTransition, meta: TransitionMeta): string[] {
    const errors: string[] = [];
    const at = `[${folder}]`;

    if (meta.slug !== folder) errors.push(`${at} meta slug "${meta.slug}" must equal the folder name`);
    if (def.name !== folder) errors.push(`${at} definition name "${def.name}" must equal the folder name`);

    for (const field of ["name", "category", "description"] as const) {
        if (!meta[field]?.trim()) errors.push(`${at} meta ${field} is required`);
    }

    if (meta.engine !== "gsap" && meta.engine !== "webgl") errors.push(`${at} meta engine must be "gsap" or "webgl"`);

    for (const key of Object.keys(meta.previewOptions ?? {})) {
        if (getOptionValue(def.defaults, key) === undefined) {
            errors.push(`${at} previewOptions key "${key}" has no matching default`);
        }
    }

    for (const control of meta.controls) {
        const value = getOptionValue(def.defaults, control.key);
        const where = `${at} control "${control.key}"`;

        if (value === undefined) {
            errors.push(`${where} has no matching default`);
            continue;
        }

        switch (control.type) {
            case "number":
                if (typeof value !== "number") {
                    errors.push(`${where} default must be a number`);
                } else if (value < control.min || value > control.max) {
                    errors.push(`${where} default ${value} is outside [${control.min}, ${control.max}]`);
                } else if (!isAligned(value, control.min, control.step)) {
                    errors.push(`${where} default ${value} is not aligned to step ${control.step}`);
                }
                if (control.inputMin !== undefined) {
                    if (control.inputMin > control.min) {
                        errors.push(`${where} inputMin ${control.inputMin} is above min ${control.min}`);
                    } else if (!isAligned(control.min, control.inputMin, control.step)) {
                        errors.push(`${where} min ${control.min} is not a step away from inputMin ${control.inputMin}`);
                    }
                }
                break;
            case "select":
                if (!control.options.some((option) => option.value === value)) {
                    errors.push(`${where} default "${String(value)}" is not one of its options`);
                }
                break;
            case "color":
                if (typeof value !== "string") errors.push(`${where} default must be a color string`);
                break;
            case "toggle":
                if (typeof value !== "boolean") errors.push(`${where} default must be a boolean`);
                break;
        }
    }

    return errors;
}
