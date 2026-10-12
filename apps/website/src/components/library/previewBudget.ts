export type PreviewBudget = {
    /** True when `id` holds (or just took) a slot; otherwise it waits in line. */
    request: (id: string) => boolean;
    /** Frees `id`'s slot or place in line, promoting the next waiting id. */
    release: (id: string) => void;
    active: () => string[];
    subscribe: (listener: () => void) => () => void;
};

/** Caps how many previews animate at once; extra requests wait in FIFO order. */
export function createPreviewBudget(max = 3): PreviewBudget {
    let active: string[] = [];
    let waiting: string[] = [];
    const listeners = new Set<() => void>();
    const notify = () => listeners.forEach((listener) => listener());

    return {
        request(id) {
            if (active.includes(id)) return true;

            if (active.length < max) {
                active = [...active, id];
                waiting = waiting.filter((w) => w !== id);
                notify();
                return true;
            }

            if (!waiting.includes(id)) waiting = [...waiting, id];
            return false;
        },

        release(id) {
            waiting = waiting.filter((w) => w !== id);
            if (!active.includes(id)) return;

            active = active.filter((a) => a !== id);
            const [next, ...rest] = waiting;
            if (next) {
                active = [...active, next];
                waiting = rest;
            }
            notify();
        },

        active: () => active,

        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}
