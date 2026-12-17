import { shouldHandleClick } from "../runtime/shouldHandleClick";

const base = {
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
};
const here = "https://site.dev/transitions";
const about = { href: "https://site.dev/about", target: "" };

it.each([
    ["plain internal link", base, about, true],
    ["target _self", base, { href: "https://site.dev/about", target: "_self" }, true],
    ["query change", base, { href: "https://site.dev/transitions?c=lines", target: "" }, true],
    ["ctrl", { ...base, ctrlKey: true }, about, false],
    ["meta", { ...base, metaKey: true }, about, false],
    ["shift", { ...base, shiftKey: true }, about, false],
    ["alt", { ...base, altKey: true }, about, false],
    ["middle button", { ...base, button: 1 }, about, false],
    ["defaultPrevented", { ...base, defaultPrevented: true }, about, false],
    ["_blank", base, { href: "https://site.dev/about", target: "_blank" }, false],
    ["external origin", base, { href: "https://other.dev/", target: "" }, false],
    ["mailto", base, { href: "mailto:a@b.c", target: "" }, false],
    ["same route", base, { href: here, target: "" }, false],
    ["hash only on same route", base, { href: `${here}#catalog`, target: "" }, false],
    ["malformed href", base, { href: "http://[bad", target: "" }, false],
])("%s", (_, event, anchor, expected) => {
    expect(shouldHandleClick(event, anchor, here)).toBe(expected);
});
