/**
 * Blog post: SAT inference questions (batch 2026-W53, Wednesday 2026-12-30).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-23]
 *
 * plain English: how Inferences questions in Information and Ideas work (the choice that most
 * logically completes a short text) and how to support an answer from the text alone, 66 days
 * before the Mar 6 test (Dec 30 → Mar 6: 1 + 31 + 28 + 6 = 66). Both practice items are written
 * for this post and their facts are made up; no official question is reproduced. Every SAT fact
 * is College Board's (Assessment Framework v4, pp. 51, 56, 126, 129–131). The four steps in "How to
 * work through one" are this post's own suggestion and say so; the framework cited there backs the
 * principle (p. 130), not the steps. No Lyceon claim.
 */
import {
  CB_ASSESSMENT_FRAMEWORK,
  CB_QUESTION_BANK,
  CB_READING_WRITING,
  CB_SAT_DATES,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-inference-questions",
  category: "Reading and Writing",
  tags: ["information-and-ideas", "reading-and-writing"],
  batch: "2026-W53",
  publishAt: "2026-12-30T07:00",
  targetKeyword: "sat inference questions",
  page: {
    title: "SAT Inference Questions: How to Answer Them | Lyceon",
    description:
      "SAT inference questions stop a short text before its conclusion and ask you to finish it. How to find the answer the text supports, with two practice items.",
    h1: "SAT Inference Questions: How to Find the Answer the Text Supports",
    intro: [
      {
        type: "p",
        text: "An SAT inference question gives you a short text that stops just before its conclusion. You pick the choice that finishes it most logically. Everything you need is in the text. The next SAT is March 6, 2027, 66 days away.",
        sources: [CB_ASSESSMENT_FRAMEWORK, CB_SAT_DATES],
      },
    ],
    sections: [
      {
        heading: "Where they appear on the test",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board calls this skill Inferences. It's one of three in Information and Ideas, a content area that makes up about 26% of the scored Reading and Writing questions (12 to 14 questions). The other two skills are Central Ideas and Details and Command of Evidence.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: 'The text is 25 to 150 words long and ends in a blank. In College Board\'s samples, the words before the blank tell you a conclusion is coming, such as "these observations suggest that." The question then asks, "Which choice most logically completes the text?"',
            sources: [CB_READING_WRITING, CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "What makes an answer right",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The right answer follows from what the text says. It doesn't have to be the only conclusion anyone could draw. College Board says it's the most logical one among the four choices, and that you should be able to choose it because it's strong, not because the others look worse.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "You don't need to know the subject. The questions assume general high school knowledge, and the text supplies the rest.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "How to work through one",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board says the right answer follows from the information in the text. The steps below are one way to find it. They're our suggestion, not College Board's instructions.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "List the facts. Put each one in a few plain words as you read.",
              "Ask what they show together. The conclusion should use all of the main facts, not only the last one.",
              "Finish the sentence yourself before you read the choices.",
              "Test each choice against the text. Point to the words that support it. If you have to add a fact of your own, cross it out.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Example 1: The bakery",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "We wrote both practice items here, and the details in them are made up.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: '"A bakery moved its bread from the back of the shop to the front, and bread sales rose. The owner credited the move. That same week, however, the only other bakery in town closed. Sales of the shop\'s cakes, which stayed where they were, rose by about as much as sales of its bread. These facts suggest that ______"',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "A) customers in the town prefer bread to cake.",
              "B) the other bakery closed because it was losing customers to the shop.",
              "C) the move may not be the main reason bread sales rose.",
              "D) cake sales would have risen even more if the cakes had been moved too.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "The answer is C. Cakes weren't moved, yet their sales rose about as much, and a competitor had just closed. Both facts point away from the move. The text never says which product people prefer (A) or why the other bakery closed (B). D is a guess: cake sales rose without a move, so the text doesn't show that moving the cakes would help.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Example 2: The lichen",
        level: 2,
        blocks: [
          {
            type: "p",
            text: '"In one forest, a lichen is common on the shaded north side of tree trunks and rare on the sunny south side, where bark dries out quickly. Researchers shaded the south side of some trees. The bark there no longer dried out quickly, and the lichen spread to it. On other trees, they left the south side in full sun but misted it to keep the bark damp. The lichen spread there as well. These results suggest that the lichen is rare on the south side mainly because ______"',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "A) it can't grow in direct sunlight.",
              "B) the bark there doesn't stay damp enough.",
              "C) the bark there is thicker than on the north side.",
              "D) misting removes it from the bark.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "The answer is B. The lichen spread whenever the bark was damp, in shade or in sun. A fits the first test but not the second, where the lichen grew in full sun. The text says nothing about how thick the bark is (C), and D reverses what happened.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Wrong answers to watch for",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The wrong choices in these two examples go wrong in four ways. Keep a note of the kind behind each question you miss. A pattern may show up.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "It brings in something the text never mentions, like the bark's thickness.",
              "It uses only some of the facts, like the sunlight answer.",
              "It goes further than the facts do, like the guess about moving the cakes.",
              "It says the opposite of the text, like the misting answer.",
            ],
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
            text: "In College Board's Student Question Bank, choose Reading and Writing, then Information and Ideas, then Inferences to practice only these questions.",
            sources: [CB_QUESTION_BANK, CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "links",
            items: [
              {
                label: "SAT Information and Ideas practice questions",
                href: "/sat-practice-questions/reading-and-writing/information-and-ideas",
              },
              {
                label: "SAT vocabulary practice",
                href: "/blog/sat-vocabulary-practice",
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
        question: "How many inference questions are on the SAT?",
        answer:
          "College Board doesn't give a count for Inferences alone. It shares Information and Ideas, about 12 to 14 questions, with Central Ideas and Details and Command of Evidence.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
      {
        question: "Do I need outside knowledge for SAT inference questions?",
        answer:
          "No. College Board says you can answer them with the text and the general knowledge from a typical high school curriculum.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
    ],
  },
};

export default post;
