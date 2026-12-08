/**
 * The build-time shrink of an overlong handwritten line.
 *
 * @spec [Worked-examples layout: every drawn line inside the safe area] | @implemented [2026-11-30]
 * | plain English: runs the exact page-side helpers the composition ships (FIT_JS) against an
 * element that behaves like a `.hand` line under the real kit.css: nowrap, absolutely placed at
 * `left`, its box capped at `max-width`, its ink as wide as the font makes it. Dec 1 of 2026-W49
 * (SATM22M3D2H) drew 84px past the safe area: the old helper measured the capped box
 * (offsetLeft + offsetWidth = 90 + 822 = 912 = the safe right edge), so it never shrank the line
 * and only layout-check caught it, after the render.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIT_JS, safeArea } from "../../scripts/worked-examples/composition";

const KIT_CSS = readFileSync(
  join(process.cwd(), "video-kit/worked-examples/templates/kit.css"),
  "utf8",
);
const COMPOSITION_TS = readFileSync(
  join(process.cwd(), "scripts/worked-examples/composition.ts"),
  "utf8",
);

/** The `.hand` rule's left and max-width, read from the kit, not retyped. */
function handRule(): { left: number; maxWidth: number; nowrap: boolean } {
  const rule = /^\.hand \{(.*)\}\s*$/m.exec(KIT_CSS)?.[1] ?? "";
  const px = (prop: string): number =>
    Number(
      new RegExp(`(?:^|;)\\s*${prop}:\\s*(\\d+)px`).exec(rule)?.[1] ?? NaN,
    );
  return {
    left: px("left"),
    maxWidth: px("max-width"),
    nowrap: /white-space:\s*nowrap/.test(rule),
  };
}

type FakeHand = {
  style: { fontSize: string };
  readonly offsetLeft: number;
  readonly offsetWidth: number;
  readonly scrollWidth: number;
  readonly offsetTop: number;
  readonly offsetHeight: number;
};

/** A nowrap line whose ink is `inkAtStart` px wide at `startPx`, scaling with the font. */
function fakeHand(startPx: number, inkAtStart: number): FakeHand {
  const { left, maxWidth } = handRule();
  const el: FakeHand = {
    style: { fontSize: `${startPx}px` },
    get offsetLeft() {
      return left;
    },
    get scrollWidth() {
      return Math.ceil((inkAtStart * parseFloat(el.style.fontSize)) / startPx);
    },
    get offsetWidth() {
      return Math.min(maxWidth, el.scrollWidth);
    },
    offsetTop: 0,
    offsetHeight: 0,
  };
  return el;
}

/** Runs FIT_JS and the composition's own `.hand` call on one element; returns the font size. */
function fitHand(el: FakeHand): number {
  const call =
    /querySelectorAll\("\.hand"\)\.forEach\(\(el\) => (fit\(el, \(e\) => [^;]*\))\);/.exec(
      COMPOSITION_TS,
    )?.[1];
  if (!call) throw new Error("the composition's .hand fit call was not found");
  const run = new Function(
    "el",
    "SAFE",
    "getComputedStyle",
    `${FIT_JS}\n${call};`,
  ) as (
    el: FakeHand,
    safe: { right: number },
    gcs: (e: FakeHand) => { fontSize: string },
  ) => void;
  run(el, safeArea(), (e) => ({ fontSize: e.style.fontSize }));
  return parseFloat(el.style.fontSize);
}

describe("an overlong handwritten line shrinks at build time", () => {
  it("the fixture is the real shape: nowrap, box capped at the safe right edge", () => {
    const { left, maxWidth, nowrap } = handRule();
    expect(nowrap).toBe(true);
    expect(left + maxWidth).toBe(safeArea().right);
    const el = fakeHand(104, maxWidth + 84);
    // The box stops at the safe edge while the ink runs 84px past it: the case a box check misses.
    expect(el.offsetLeft + el.offsetWidth).toBe(safeArea().right);
    expect(el.offsetLeft + el.scrollWidth).toBe(safeArea().right + 84);
  });

  it("an 84px nowrap overflow at 104px is shrunk until the ink is inside the safe area", () => {
    const { maxWidth } = handRule();
    const el = fakeHand(104, maxWidth + 84);
    const size = fitHand(el);
    expect(size).toBeLessThan(104);
    expect(el.offsetLeft + el.scrollWidth).toBeLessThanOrEqual(
      safeArea().right,
    );
    // It stops at the first size that fits, not lower.
    const bigger = fakeHand(104, maxWidth + 84);
    bigger.style.fontSize = `${size + 2}px`;
    expect(bigger.offsetLeft + bigger.scrollWidth).toBeGreaterThan(
      safeArea().right,
    );
  });

  it("a line that already fits keeps its size", () => {
    const { maxWidth } = handRule();
    const el = fakeHand(104, maxWidth - 10);
    expect(fitHand(el)).toBe(104);
  });
});
