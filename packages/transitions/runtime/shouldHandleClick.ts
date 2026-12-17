type ClickLike = {
    button: number;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    defaultPrevented: boolean;
};

type AnchorLike = {
    /** Resolved absolute URL (what `anchor.href` returns). */
    href: string;
    target: string;
};

/**
 * Decides whether a link click should run a transition. Anything the
 * browser should handle natively (new tab, external, same page) returns false.
 */
export function shouldHandleClick(
    event: ClickLike,
    anchor: AnchorLike,
    currentHref: string,
): boolean {
    if (event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.target && anchor.target !== "_self") return false;

    let next: URL;
    let current: URL;

    try {
        next = new URL(anchor.href, currentHref);
        current = new URL(currentHref);
    } catch {
        return false;
    }

    if (next.origin !== current.origin) return false;

    const sameRoute =
        next.pathname === current.pathname && next.search === current.search;

    return !sameRoute;
}
