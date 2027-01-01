/**
 * Blog post: SAT Command of Evidence questions (batch 2027-W01, Monday 2027-01-04).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2027-01-plan/PLAN.md]
 *       | @implemented [2026-12-30]
 *
 * plain English: how Command of Evidence questions in Information and Ideas work, textual
 * (findings that support or weaken a claim, and quotations) and quantitative (tables and graphs),
 * and how to check each answer against the claim, 61 days before the Mar 6 test (Jan 4 → Mar 6:
 * 27 + 28 + 6 = 61). All three practice items, the lines of verse and the table are written for
 * this post and made up; no official question is reproduced. Every SAT fact is College Board's
 * (Assessment Framework v4, pp. 51, 54–56, 126–128). The checking steps are this post's own
 * suggestion and say so. No Lyceon claim.
 */
import {
  CB_ASSESSMENT_FRAMEWORK,
  CB_QUESTION_BANK,
  CB_SAT_DATES,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-command-of-evidence-questions",
  category: "Reading and Writing",
  tags: ["information-and-ideas", "reading-and-writing"],
  batch: "2027-W01",
  publishAt: "2027-01-04T07:00",
  targetKeyword: "sat command of evidence questions",
  page: {
    title: "SAT Command of Evidence Questions, Explained | Lyceon",
    description:
      "SAT Command of Evidence questions give you a claim and ask which finding, quotation or data fits it. How to check each choice, with three practice items.",
    h1: "SAT Command of Evidence Questions: How to Match Evidence to a Claim",
    intro: [
      {
        type: "p",
        text: "A Command of Evidence question gives you a claim and four pieces of evidence. You pick the one that does what the question asks, such as support the claim or weaken it. Several choices can sound reasonable, so check each one against the exact claim. The next SAT is March 6, 2027, 61 days away.",
        sources: [CB_ASSESSMENT_FRAMEWORK, CB_SAT_DATES],
      },
    ],
    sections: [
      {
        heading: "Textual and quantitative questions",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Command of Evidence is one of three skills in Information and Ideas, a content area that makes up about 26% of the scored Reading and Writing questions (12 to 14 questions). The evidence can be textual or quantitative.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "Textual evidence is in words. A question about research may ask which finding would support or weaken a hypothesis. A question about literature may ask which quotation best illustrates a claim about the work.",
              "Quantitative evidence is in a table, line graph or bar graph. You pick the choice that uses the data to complete or support a statement.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "You aren't expected to know the research. College Board says you don't even need to consider whether a finding really happened. Suppose each choice is true, then ask what it would do to the claim.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "How to check a choice",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "These steps are our suggestion, not College Board's instructions. They keep your attention on the claim, which is what the evidence has to match.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "Find the claim and put it in your own words. Note every part of it.",
              "Read what the question wants: support, weaken, illustrate or complete.",
              "Before you look at the choices, decide what good evidence would have to show.",
              "Test each choice against the whole claim. A true or interesting statement is still wrong if it doesn't bear on the claim.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Example 1: A finding",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "We wrote the three practice items here. The study, the poem and the data are made up.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: '"In a community garden, tomato plants beside a busy path grew shorter stems than tomato plants in a quiet corner. A gardener hypothesized that the stems by the path were shorter because people walking past kept brushing against the plants. Which finding, if true, would most directly support the gardener\'s hypothesis?"',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "A) Tomato plants by the path produced about as much fruit as tomato plants in the quiet corner.",
              "B) The soil by the path contained far fewer nutrients than the soil in the quiet corner.",
              "C) In the quiet corner, tomato plants that were brushed by hand every day grew shorter stems than the untouched plants next to them.",
              "D) In the quiet corner, pepper plants grew shorter stems than tomato plants did.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "The answer is C. The claim is that brushing causes short stems. In C, plants in the same corner differ in whether they're brushed, and the brushed ones are shorter. Fruit (A) and peppers (D) don't tell you anything about brushing. B offers a different explanation, and it's what you'd pick if the question asked which finding would weaken the hypothesis. Always check which one it wants.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Example 2: A quotation",
        level: 2,
        blocks: [
          {
            type: "p",
            text: '"In a poem about leaving a fishing town, the speaker says that she misses the town but is also glad she left. Which quotation from the poem most effectively illustrates the claim?"',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              'A) "The harbor lamps came on at five, / and every boat was counted in."',
              'B) "I\'d trade this city, stone by stone, / to hear the gulls at home again."',
              'C) "No tide could call me back to nets. / I shut the gate and felt the sun."',
              'D) "I ache for salt along the sill, / yet thank the road that took me out."',
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: 'The answer is D. The claim has two parts, and D covers both: "I ache for salt" shows she misses the town, and "thank the road that took me out" shows she\'s glad she left. B has only the first part and C only the second. A describes the harbor without saying how she feels.',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Example 3: A table",
        level: 2,
        blocks: [
          {
            type: "table",
            caption: "Checkouts at a town library in the first week of May",
            head: ["Format", "2021", "2025"],
            rows: [
              ["Print books", "640", "655"],
              ["E-books", "120", "310"],
              ["Digital magazines", "90", "205"],
            ],
            note: "Made-up data for practice.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: '"A librarian compared checkouts in the same week of 2021 and 2025. She concluded that borrowing grew mainly in digital formats, not in print. As evidence, she noted that ______ Which choice most effectively uses data from the table to complete the statement?"',
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "ul",
            items: [
              "A) e-book checkouts rose from 120 to 310, while print book checkouts rose only from 640 to 655.",
              "B) print books were checked out more often than e-books in both 2021 and 2025.",
              "C) digital magazine checkouts rose from 90 to 310, while print book checkouts rose only from 640 to 655.",
              "D) print book checkouts rose from 640 in 2021 to 655 in 2025.",
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "The answer is A. The claim compares growth in two kinds of borrowing, so the evidence has to show both. E-books grew by 190 and print by 15. B is true, but it's about which format is bigger, not which one grew. C has the right idea and a wrong number. Magazines reached 205, not 310. D is accurate and leaves out the digital half.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "On questions with data, check two things for each choice: whether the numbers match the table, and whether they make the point. B and D pass the first check and fail the second.",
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
            text: "In College Board's Student Question Bank, choose Reading and Writing, then Information and Ideas, then Command of Evidence. When you miss one, write down which part of the claim your choice left out.",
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
                label: "SAT inference questions",
                href: "/blog/sat-inference-questions",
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
        question: "How many Command of Evidence questions are on the SAT?",
        answer:
          "College Board's test specifications don't give a count for Command of Evidence alone. It shares Information and Ideas, about 12 to 14 questions, with Central Ideas and Details and Inferences.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
      {
        question: "Do I need to have read the poem or novel in the question?",
        answer:
          "No. College Board says these questions don't require prior knowledge of the work. The claim is given to you, and you can judge each quotation on its own.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
    ],
  },
};

export default post;
