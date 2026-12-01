/**
 * The bank-match check: no chunk may carry an item a student might see.
 *
 * @spec [Karl's ruling 2026-11-30 (PR 1): drop any chunk whose worked example matches a questions
 *       or cb_questions row, same stem or same numbers; scripts/rag/bank-match.ts]
 *       | @implemented [2026-12-01]
 *
 * plain English:
 *   B1 the item's expression in the chunk (a window with two distinctive numbers), under
 *      different punctuation, case and LaTeX, is a stem match.
 *   B2 the item's number sequence, in order, inside the chunk's is a numbers match, whatever the
 *      words; thousands commas and trailing zeros do not hide it.
 *   B3 what made the first rule drop 59 of 74 chunks is NOT a match: boilerplate every item uses
 *      ("the function f is defined by") and small numbers every chunk uses (2, 3).
 *   B4 the same method on other numbers is not a match.
 *   B5 a copied passage (a 12-word window) is a stem match.
 *   B6 the repo bank loads authored items and the College Board corpus.
 */
import { describe, expect, it } from "vitest";
import {
  bankMatch,
  canonicalNumber,
  itemWindows,
  loadRepoBank,
  normaliseWords,
  numberSequence,
  numbersQualify,
  type BankItem,
} from "../../scripts/rag/bank-match";

const ITEM: BankItem = {
  source: "questions",
  id: "SATM1BANK01",
  stem: "The graph of $(x-6)^{2} + (y-3)^{2} = 81$ in the $xy$-plane is a circle. What is the length of the radius of this circle?",
  passage: null,
};

describe("bank-match (2026-12-01)", () => {
  it("B1 the item's expression is a stem match through punctuation, case and LaTeX", () => {
    const chunk =
      "Example. The GRAPH OF (x - 6)^2 + (y - 3)^2 = 81: read the radius as the square root of the right side.";
    expect(bankMatch(chunk, [ITEM])).toEqual({
      source: "questions",
      id: "SATM1BANK01",
      kind: "stem",
    });
  });

  it("B2 the item's number sequence, in order, is a numbers match", () => {
    const chunk =
      "Consider (x - 6)^2 + (y - 3)^2 = 81 once more: its radius is 9, the square root of the constant.";
    expect(numberSequence(ITEM.stem)).toEqual(["6", "2", "3", "2", "81"]);
    expect(numbersQualify(numberSequence(ITEM.stem))).toBe(true);
    // A stem window needs 8 shared words; this chunk shares the numbers, not the wording.
    expect(
      bankMatch(chunk, [{ ...ITEM, stem: "(x-6)^2+(y-3)^2=81. Radius?" }])
        ?.kind,
    ).toBe("numbers");
    expect(
      numberSequence("It cost 1,250.50 dollars, then 3.0 and 007"),
    ).toEqual(["1250.5", "3", "7"]);
    expect(canonicalNumber("2.50")).toBe("2.5");
    expect(canonicalNumber("0.5")).toBe("0.5");
  });

  it("B3 boilerplate and small numbers every chunk shares are not a match", () => {
    const boilerplate: BankItem = {
      source: "cb_corpus",
      id: "x",
      stem: "The function f is defined by f(x) = x^2 + 2x + 3. What is the value of f(2)?",
      passage: null,
    };
    const smallNumbers: BankItem = {
      source: "cb_corpus",
      id: "y",
      stem: "What is the value of 2^2 + 2^3 when x = 2?",
      passage: null,
    };
    expect(numbersQualify(numberSequence(smallNumbers.stem))).toBe(false);
    const chunk =
      "The function f is defined by f(x) = x^2 + 5x + 6. To find f(2), substitute: 2^2 + 2^3 is not needed; f(2) = 4 + 10 + 6 = 20.";
    expect(bankMatch(chunk, [boilerplate, smallNumbers])).toBeNull();
    // Its only windows are 12-word ones: no 8-word window holds two distinctive numbers.
    const wins = itemWindows(normaliseWords(boilerplate.stem));
    expect(wins.length).toBeGreaterThan(0);
    expect(wins.every((w) => w.split(" ").length === 12)).toBe(true);
  });

  it("B4 the same method on other numbers is not a match", () => {
    const chunk =
      "For a circle written as (x - h)^2 + (y - k)^2 = r^2, the centre is (h, k) and the radius is r. With (x + 4)^2 + (y - 7)^2 = 49 the radius is 7.";
    expect(bankMatch(chunk, [ITEM])).toBeNull();
  });

  it("B5 a copied passage is a stem match", () => {
    const rw: BankItem = {
      source: "questions",
      id: "SATRW1BANK1",
      stem: "Which choice completes the text?",
      passage:
        "The museum's new wing, which opened last spring after years of delay, houses the largest collection of glass art in the region.",
    };
    expect(
      bankMatch(
        "A nonessential clause: the museum's new wing, which opened last spring after years of delay, houses a collection.",
        [rw],
      )?.kind,
    ).toBe("stem");
  });

  it("B6 the repo bank loads authored items and the College Board corpus", () => {
    const bank = loadRepoBank("content");
    expect(bank.some((b) => b.source === "cb_corpus")).toBe(true);
    expect(bank.some((b) => b.source === "authored")).toBe(true);
    expect(bank.every((b) => b.stem.trim() !== "")).toBe(true);
  });
});
