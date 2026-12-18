// Plain module (no "use client"): the server header and the client links
// both read these strings. Exported from a client module, a server import
// would get a client reference instead of the string.
export const navLinkClass =
    "rounded-control px-2 py-1.5 text-sm sm:px-3 transition-colors duration-(--duration-fast)";
