import { createRef } from "react";

export function createTransitionRefs() {
  return {
    path: createRef<SVGPathElement>(),
    circle: createRef<SVGCircleElement>(),

    line1: createRef<SVGPathElement>(),
    line2: createRef<SVGPathElement>(),
    line3: createRef<SVGPathElement>(),
    line4: createRef<SVGPathElement>(),
    line5: createRef<SVGPathElement>(),
    line6: createRef<SVGPathElement>(),
    line7: createRef<SVGPathElement>(),
    line8: createRef<SVGPathElement>(),
    line9: createRef<SVGPathElement>(),
    line10: createRef<SVGPathElement>(),
    line11: createRef<SVGPathElement>(),
    line12: createRef<SVGPathElement>(),
    line13: createRef<SVGPathElement>(),
    line14: createRef<SVGPathElement>(),
    line15: createRef<SVGPathElement>(),
    line16: createRef<SVGPathElement>(),
    line17: createRef<SVGPathElement>(),
    line18: createRef<SVGPathElement>(),
    line19: createRef<SVGPathElement>(),
    line20: createRef<SVGPathElement>(),
    line21: createRef<SVGPathElement>(),

    lines: {
      current: [] as SVGPathElement[],
    },
    squares: {
      current: [] as SVGRectElement[],
    },

    gradientStart: createRef<SVGStopElement>(),
    gradientEnd: createRef<SVGStopElement>(),

    mask: createRef<SVGPathElement>(),

    origin: {
      x: 0,
      y: 0,
    },
  };
}

export type TransitionRefs = ReturnType<typeof createTransitionRefs>;
