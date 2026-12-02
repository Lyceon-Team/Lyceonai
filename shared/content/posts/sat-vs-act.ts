/**
 * Blog post: SAT vs ACT (batch 2026-W50, Wednesday 2026-12-09).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-02]
 *
 * plain English: for parents planning junior-year spring testing: how the two tests differ in
 * sections, length, time per question, scoring, calculator rules and format, the ACT's optional
 * science and writing, what concordance tables can and can't tell you, and a way to choose. Each
 * test is described from its own maker's pages; the per-question times are recomputed from the
 * published minutes and question counts. No Lyceon claim.
 */
import {
  ACT_ONLINE_TESTING,
  ACT_TEST_DATES,
  ACT_THE_ACT,
  ACT_UNDERSTANDING_SCORES,
  CB_BLUEBOOK_PRACTICE_TESTS,
  CB_BLUEBOOK_SAT_WEEKEND,
  CB_CALCULATOR,
  CB_COMPARE_SAT_ACT,
  CB_READING_WRITING,
  CB_SAT_ACT_CONCORDANCE,
  CB_SAT_DATES,
  CB_SAT_STUDENT_GUIDE,
  CB_SCORE_RELEASE_DATES,
  CB_SCORES,
  CB_STRUCTURE,
  CB_WHEN_TO_TAKE_SAT,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-vs-act",
  category: "Planning",
  tags: ["sat-basics", "college-admissions"],
  batch: "2026-W50",
  publishAt: "2026-12-09T07:00",
  targetKeyword: "sat vs act",
  page: {
    title: "SAT vs ACT: How the Two Tests Differ | Lyceon",
    description:
      "SAT vs ACT for parents: how the tests compare on length, sections, time per question, scoring and calculators, and a simple way to choose one.",
    h1: "SAT vs. ACT: Which Test Should Your Teen Take?",
    intro: [
      {
        type: "p",
        text: "Both the SAT and the ACT are widely accepted for college admission. They differ in sections, pacing, scoring and calculator rules. Here's how they compare, taken from each test maker's own pages, and a practical way to choose.",
        sources: [CB_COMPARE_SAT_ACT, ACT_THE_ACT],
      },
    ],
    sections: [
      {
        heading: "SAT and ACT side by side",
        level: 2,
        blocks: [
          {
            type: "table",
            caption: "SAT and ACT at a glance",
            head: ["Feature", "SAT", "ACT"],
            rows: [
              [
                "Sections",
                "Reading and Writing; Math",
                "English, math and reading; science and writing are optional",
              ],
              [
                "Testing time",
                "2 hours 14 minutes",
                "2 hours 5 minutes; 2 hours 45 minutes with science",
              ],
              [
                "Questions",
                "54 Reading and Writing, 44 Math",
                "50 English, 45 math, 36 reading; 40 science if taken",
              ],
              [
                "Score scale",
                "400 to 1600, the sum of two section scores of 200 to 800",
                "1 to 36; the Composite is the average of English, math and reading",
              ],
              [
                "Calculator",
                "Allowed for the whole Math section, with Desmos built into the test app",
                "Allowed on the math test only",
              ],
              [
                "Format",
                "Digital, in the Bluebook app at a test center",
                "Paper or online at a test center. Outside the U.S., online only.",
              ],
              [
                "Scores",
                "About two weeks after a weekend test (March 6, 2027 scores come out March 19)",
                "About 2 to 4 weeks after the test",
              ],
            ],
            note: "From College Board and ACT pages, read December 2, 2026. With both science and writing, ACT testing time is 3 hours 25 minutes.",
            sources: [
              CB_STRUCTURE,
              CB_SCORES,
              CB_SAT_STUDENT_GUIDE,
              CB_CALCULATOR,
              CB_BLUEBOOK_SAT_WEEKEND,
              CB_SCORE_RELEASE_DATES,
              ACT_THE_ACT,
              ACT_UNDERSTANDING_SCORES,
              ACT_ONLINE_TESTING,
              ACT_TEST_DATES,
            ],
          },
        ],
      },
      {
        heading: "Pacing and time per question",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The ACT asks more questions in less time. On the SAT, there are about 71 seconds per Reading and Writing question and about 95 seconds per Math question. On the ACT, there are about 42 seconds per English question, about 67 seconds per math or reading question, and 60 seconds per science question.",
            sources: [CB_STRUCTURE, ACT_THE_ACT],
          },
          {
            type: "p",
            text: "The reading looks different too. Each SAT Reading and Writing question comes with its own short passage, or pair of passages, of 25 to 150 words. If your teen often runs out of time on tests at school, compare how each test's pacing felt on a practice test.",
            sources: [CB_READING_WRITING],
          },
        ],
      },
      {
        heading: "Optional science and writing on the ACT",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "On the ACT, science (40 questions in 40 minutes) and writing (one essay prompt in 40 minutes) are optional, and neither counts toward the Composite score. Taking science adds a science score and a STEM score, the average of math and science. The SAT has two sections only, Reading and Writing and Math.",
            sources: [ACT_THE_ACT, ACT_UNDERSTANDING_SCORES, CB_STRUCTURE],
          },
        ],
      },
      {
        heading: "Comparing an SAT score with an ACT score",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board and ACT publish official concordance tables that line up scores on the two tests. College Board cautions that a score matched this way isn't a perfect prediction of how a student would do on the other test, and that SAT and ACT section scores shouldn't be combined into one superscore.",
            sources: [CB_SAT_ACT_CONCORDANCE],
          },
        ],
      },
      {
        heading: "How to choose",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Take one full-length practice test of each, timed. Bluebook has free, scored SAT practice tests, and ACT offers free practice tests on its site.",
              "Line the two results up with the concordance tables, then weigh where your teen did relatively better and which pace felt manageable.",
              "Check each college's testing policy on its admissions website. Policies vary and can change from year to year.",
            ],
            sources: [
              CB_BLUEBOOK_PRACTICE_TESTS,
              ACT_THE_ACT,
              CB_SAT_ACT_CONCORDANCE,
            ],
          },
          {
            type: "p",
            text: "Then look at the calendar. College Board and ACT never give their tests on the same day. The next SAT is Saturday, March 6, 2027, with registration due February 19. After December 12, the next ACT is February 27, 2027, with registration due January 22, or February 9 with a late fee.",
            sources: [CB_WHEN_TO_TAKE_SAT, CB_SAT_DATES, ACT_THE_ACT],
          },
          {
            type: "links",
            items: [
              {
                label: "Free SAT practice test",
                href: "/free-sat-practice-test",
              },
              {
                label: "What's a good SAT score?",
                href: "/what-is-a-good-sat-score",
              },
              {
                label: "How long is the SAT?",
                href: "/blog/how-long-is-the-sat",
              },
            ],
          },
          { type: "cta" },
        ],
      },
    ],
    faq: [
      {
        question: "Do colleges prefer the SAT or the ACT?",
        answer:
          "Both are widely accepted for college admission. ACT says every U.S. college accepts the ACT, but not every college requires a score. Check each college's own policy on its admissions website.",
        sources: [CB_COMPARE_SAT_ACT, ACT_THE_ACT],
      },
      {
        question: "Is the ACT science section required?",
        answer:
          "No. ACT lists science and writing as optional, and neither counts toward the Composite score.",
        sources: [ACT_THE_ACT],
      },
    ],
  },
};

export default post;
