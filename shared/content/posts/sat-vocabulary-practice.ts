/**
 * Blog post: SAT vocabulary practice (batch 2026-W51, Wednesday 2026-12-16).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-09]
 *
 * plain English: how the digital SAT tests vocabulary (Words in Context, one of three skills in
 * Craft and Structure), which words it targets (high-utility "tier two" words, not rare ones),
 * and how to practise from reading, 80 days before the Mar 6 test (Dec 16 → Mar 6: 15 + 31 + 28
 * + 6 = 80). The example sentence and question are written for this post; no official question
 * is reproduced. Every SAT fact is College Board's (Assessment Framework v4, pp. 57–58, 121,
 * 132–133); the spacing advice cites CEPEDA_2006. No Lyceon claim.
 */
import {
  CB_ASSESSMENT_FRAMEWORK,
  CB_QUESTION_BANK,
  CB_READING_WRITING,
  CB_SAT_DATES,
  CEPEDA_2006,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-vocabulary-practice",
  category: "Reading and Writing",
  tags: ["sat-vocabulary", "reading-and-writing"],
  batch: "2026-W51",
  publishAt: "2026-12-16T07:00",
  targetKeyword: "sat vocabulary practice",
  page: {
    title: "SAT Vocabulary Practice: Words in Context | Lyceon",
    description:
      "The SAT tests vocabulary through Words in Context questions on useful academic words, not rare ones. What the questions ask and how to practice them.",
    h1: "SAT Vocabulary Practice: How to Prepare for Words in Context",
    intro: [
      {
        type: "p",
        text: "The SAT doesn't test obscure words. Its vocabulary questions ask what a common academic word means in a short passage, or which word fits a sentence best. The next test is March 6, 2027. Vocabulary grows slowly, so it pays to start well before then.",
        sources: [CB_ASSESSMENT_FRAMEWORK, CB_SAT_DATES],
      },
    ],
    sections: [
      {
        heading: "Where vocabulary shows up on the SAT",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The SAT's vocabulary questions are called Words in Context. They belong to Craft and Structure, one of the four content areas in the Reading and Writing section. Craft and Structure makes up about 28% of that section's scored questions (13 to 15 questions). Words in Context is one of its three skills.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: 'Each question comes with its own passage of 25 to 150 words. A Words in Context question asks you either to work out what a word or phrase means there, or to choose the word that fits most precisely. College Board\'s own samples end with this line: "Which choice completes the text with the most logical and precise word or phrase?"',
            sources: [CB_READING_WRITING, CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Which words the SAT tests",
        level: 2,
        blocks: [
          {
            type: "p",
            text: 'College Board says Words in Context questions focus on "high-utility academic" words, also called tier two words. They\'re useful across school subjects and careers. Its own examples are influence, produce, variety, exclusive and particular.',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "Rare words aren't the focus. College Board names lassitude, supercilious and adumbrate as words too rare to test well. A long list of obscure words is a poor use of your study time.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Common words with a second meaning",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board also notes that common words can have specialized meanings in different contexts. Watch for familiar words used in a less familiar sense. A few examples we wrote:",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              '"The reviewer gave the film qualified praise." Qualified here means limited, not having the right credentials.',
              '"Her reasoning was sound." Sound means reliable, not a noise.',
              '"The team tried a novel method." Novel means new, not a book.',
              '"The results didn\'t bear out the theory." Bear out means confirm.',
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: 'Here is a practice item in the same style, also our own. "The researchers called their findings ______: the pattern appeared at only two of the five sites they studied." The choices are tentative, conclusive, famous and decorative. The part after the colon says the evidence is limited, so tentative is the precise fit.',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "How to practice",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Read every day. College Board's framework says most vocabulary is learned through repeated exposure in context, and that vocabulary grows from frequent, wide-ranging reading. Read across subjects, since College Board draws SAT passages from four areas, literature and science among them. When a word stops you, guess its meaning from the sentence first, then check a dictionary.",
            sources: [CB_ASSESSMENT_FRAMEWORK, CB_READING_WRITING],
          },
          {
            type: "ul",
            items: [
              "The clue is in the passage. In College Board's own sample question, the right word matches a phrase that comes later in the passage. Find that phrase first.",
              "Then try each choice in the blank and keep the one that matches the clue most precisely. The question asks for the most logical and precise word, so a choice that's only close isn't enough.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "In College Board's Student Question Bank, filter by Reading and Writing, then Craft and Structure, then the Words in Context skill to practice only these questions.",
            sources: [CB_QUESTION_BANK],
          },
          {
            type: "p",
            text: "Spread your practice out instead of saving it for one long session. Research on learning shows that practice spread out over time is remembered better than the same practice crammed together.",
            sources: [CEPEDA_2006],
          },
          {
            type: "links",
            items: [
              {
                label: "SAT Craft and Structure practice questions",
                href: "/sat-practice-questions/reading-and-writing/craft-and-structure",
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
        question: "Should I memorize SAT word lists?",
        answer:
          "Not lists of rare words. College Board says the vocabulary questions focus on high-utility academic words, and that rare words such as lassitude and supercilious aren't their focus.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
      {
        question: "How many vocabulary questions are on the SAT?",
        answer:
          "College Board doesn't give a count for Words in Context alone. It shares Craft and Structure, about 13 to 15 questions, with two other skills.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
    ],
  },
};

export default post;
