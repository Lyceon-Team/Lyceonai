/**
 * Blog post: SAT Rhetorical Synthesis questions (batch 2026-W52, Monday 2026-12-21).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-16]
 *
 * plain English: how the notes-based Rhetorical Synthesis questions in Expression of Ideas work
 * (a student's notes, a stated goal, four grammatical choices) and how to answer them by testing
 * each choice against the goal, 75 days before the Mar 6 test (Dec 21 → Mar 6: 10 + 31 + 28 + 6
 * = 75). Goes beyond /sat-practice-questions/reading-and-writing/expression-of-ideas, which gives
 * only the domain's description. The practice notes and choices are written for this post, about
 * two invented lakes, and say so; College Board's sample question is described, not reproduced.
 * Every SAT fact is College Board's (Assessment Framework v4, pp. 64–66, 126; the Reading and
 * Writing page; the Student Question Bank page). No Lyceon claim.
 */
import {
  CB_ASSESSMENT_FRAMEWORK,
  CB_QUESTION_BANK,
  CB_READING_WRITING,
  CB_SAT_DATES,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-rhetorical-synthesis-questions",
  category: "Reading and Writing",
  tags: ["expression-of-ideas", "reading-and-writing"],
  batch: "2026-W52",
  publishAt: "2026-12-21T07:00",
  targetKeyword: "sat rhetorical synthesis questions",
  page: {
    title: "SAT Rhetorical Synthesis Questions: How to Answer | Lyceon",
    description:
      "Rhetorical Synthesis questions give you a student's notes and a goal. How they work and how to pick the sentence that meets the goal, with a practice item.",
    h1: "SAT Rhetorical Synthesis Questions: How to Answer Them",
    intro: [
      {
        type: "p",
        text: "Rhetorical Synthesis questions give you a short set of notes and a goal, then ask which sentence uses the notes to meet that goal. They follow a fixed pattern, so they're a good question type to learn on its own. The next SAT is March 6, 2027, 75 days away.",
        sources: [CB_ASSESSMENT_FRAMEWORK, CB_SAT_DATES],
      },
    ],
    sections: [
      {
        heading: "Expression of Ideas and its two skills",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Rhetorical Synthesis is one of two skills in Expression of Ideas, one of the four content areas in the Reading and Writing section. The other skill is Transitions. Expression of Ideas makes up about 20% of the section's scored questions, 8 to 12 questions in all.",
            sources: [CB_ASSESSMENT_FRAMEWORK, CB_READING_WRITING],
          },
          {
            type: "p",
            text: "Questions that test similar skills are grouped together in each module and arranged from easiest to hardest. So you'll usually meet these questions in a run, one after another.",
            sources: [CB_READING_WRITING],
          },
        ],
      },
      {
        heading: "The question format",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Each question opens with a student's research notes in a bulleted list: two or more facts, often from science or history. Then it states a goal and asks which sentence achieves it. College Board's sample ends with \"Which choice most effectively uses relevant information from the notes to accomplish this goal?\"",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "College Board gives examples of goals: to support a generalization, to emphasize a contrast, or, in its sample, to emphasize a similarity between two works. The right answer uses only the notes that serve the goal and leaves out the rest.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "These aren't grammar questions. College Board says every answer choice is grammatical. You're choosing the sentence that does the job, not the one that's written correctly.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "How to answer them",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Read the goal before the notes. It comes after the notes, near the end of the question, and it decides which choice is right.",
              "Turn the goal into a check. For a similarity, the sentence has to mention both things and what they share; for a contrast, both things and how they differ; for a generalization, the broad point rather than one example.",
              "Expect wrong answers that are true. In College Board's sample, every choice repeats facts from the notes. The wrong ones miss the goal: one stresses a difference when the goal is a similarity, while the remaining choices don't compare the two works.",
              "Ignore how the sentence sounds. Every choice is grammatical, so a smooth sentence that misses the goal is still wrong.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Try one",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Here's a practice item in the same style. We wrote it, and both lakes are made up. The notes:",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "Pine Lake and Reed Lake are in the same valley.",
              "Pine Lake is 40 meters deep.",
              "Reed Lake is 12 meters deep.",
              "Both lakes freeze over most winters.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "The goal is to emphasize a difference in depth between the two lakes. The choices:",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "A) Pine Lake and Reed Lake, which are in the same valley, both freeze over most winters.",
              "B) Pine Lake, at 40 meters, is more than three times as deep as Reed Lake, at 12 meters.",
              "C) Pine Lake, which freezes over most winters, is 40 meters deep.",
              "D) Reed Lake is 12 meters deep and is in the same valley as Pine Lake.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "The answer is B. It mentions both lakes and compares their depths, and 40 is more than three times 12. A points to something the lakes share, which is the opposite of the goal. C and D each give one lake's depth without comparing it with the other's.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Where to practice",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board's Student Question Bank lets you narrow questions down by skill. Choose Reading and Writing, then Expression of Ideas, then Rhetorical Synthesis to practice only these questions.",
            sources: [CB_QUESTION_BANK, CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "links",
            items: [
              {
                label: "SAT Expression of Ideas practice questions",
                href: "/sat-practice-questions/reading-and-writing/expression-of-ideas",
              },
              {
                label: "SAT grammar questions",
                href: "/blog/sat-grammar-questions",
              },
              {
                label: "Free SAT practice test",
                href: "/free-sat-practice-test",
              },
            ],
          },
          { type: "cta" },
        ],
      },
    ],
    faq: [
      {
        question: "Are Rhetorical Synthesis questions grammar questions?",
        answer:
          "No. They're part of Expression of Ideas, and College Board says every answer choice is grammatical. The right choice is the one that meets the goal the question names.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
      {
        question: "How many Rhetorical Synthesis questions are on the SAT?",
        answer:
          "College Board doesn't give a count for this skill alone. It shares Expression of Ideas, about 8 to 12 questions, with Transitions.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
    ],
  },
};

export default post;
