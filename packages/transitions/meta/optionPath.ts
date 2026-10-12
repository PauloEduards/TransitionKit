type Bag = Record<string, unknown> | unknown[];

export function getOptionValue(options: object, key: string): unknown {
    let current: unknown = options;

    for (const part of key.split(".")) {
        if (current === null || typeof current !== "object") return undefined;
        current = (current as Record<string, unknown>)[part];
    }

    return current;
}

function setIn(target: Bag, parts: string[], value: unknown): Bag {
    const [head, ...rest] = parts;
    const copy: Bag = Array.isArray(target) ? [...target] : { ...target };
    const slot = copy as Record<string, unknown>;

    slot[head] = rest.length === 0 ? value : setIn((slot[head] ?? {}) as Bag, rest, value);

    return copy;
}

/** Immutable set by dot path; numeric parts index arrays. */
export function setOptionValue<T extends object>(options: T, key: string, value: unknown): T {
    return setIn(options as Bag, key.split("."), value) as T;
}
