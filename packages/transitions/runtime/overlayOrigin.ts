const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

/**
 * Converts a click in viewport coordinates into coordinates relative to the
 * overlay, kept inside it. Without a click, the overlay center.
 */
export function overlayOrigin(
    client: { x: number; y: number } | null,
    rect: { left: number; top: number },
    width: number,
    height: number,
): { x: number; y: number } {
    if (!client) return { x: width / 2, y: height / 2 };

    return { x: clamp(client.x - rect.left, width), y: clamp(client.y - rect.top, height) };
}
