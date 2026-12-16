import { overlayOrigin } from "../runtime/overlayOrigin";

test("null → overlay center", () => {
    expect(overlayOrigin(null, { left: 0, top: 0 }, 400, 200)).toEqual({ x: 200, y: 100 });
});

test("subtracts the overlay offset", () => {
    expect(overlayOrigin({ x: 150, y: 90 }, { left: 100, top: 40 }, 400, 200)).toEqual({ x: 50, y: 50 });
});

test("clamps clicks outside the overlay", () => {
    expect(overlayOrigin({ x: -20, y: 999 }, { left: 0, top: 0 }, 400, 200)).toEqual({ x: 0, y: 200 });
});
