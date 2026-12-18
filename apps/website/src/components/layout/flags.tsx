/** Small decorative flags drawn as SVG: emoji flags render as letters on Windows. */

type FlagProps = { className?: string };

const STRIPE = 20 / 13;

export function UsFlag({ className }: FlagProps) {
    const stars: [number, number][] = [];
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < (row % 2 ? 4 : 5); col++) {
            stars.push([1.3 + col * 2.4 + (row % 2 ? 1.2 : 0), 1.2 + row * 2.05]);
        }
    }

    return (
        <svg viewBox="0 0 30 20" aria-hidden="true" focusable="false" className={className}>
            <rect width="30" height="20" fill="#fff" />
            {Array.from({ length: 7 }, (_, i) => (
                <rect key={i} y={i * 2 * STRIPE} width="30" height={STRIPE} fill="#B22234" />
            ))}
            <rect width="12" height={STRIPE * 7} fill="#3C3B6E" />
            {stars.map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.45" fill="#fff" />
            ))}
        </svg>
    );
}

export function BrFlag({ className }: FlagProps) {
    return (
        <svg viewBox="0 0 30 20" aria-hidden="true" focusable="false" className={className}>
            <rect width="30" height="20" fill="#009C3B" />
            <path d="M15 2.2 27.6 10 15 17.8 2.4 10Z" fill="#FFDF00" />
            <circle cx="15" cy="10" r="5" fill="#002776" />
            <path d="M10.2 8.9c3.4-.5 7-.1 9.7 1.6l-.2.9c-2.6-1.6-6.1-2-9.6-1.5Z" fill="#fff" />
        </svg>
    );
}
