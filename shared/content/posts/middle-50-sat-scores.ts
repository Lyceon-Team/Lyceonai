/**
 * Blog post: middle 50 SAT scores (batch 2026-W51, Friday 2026-12-18).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-09]
 *
 * plain English: published the day Dec 5 scores are released. What a college's middle 50% SAT
 * range is (25th to 75th percentile; BigFuture and the IPEDS glossary), where to find it
 * (BigFuture, College Navigator), what the federal figures count (enrolled first-time students
 * whose scores were used, transfer students in a separate table since the 2025–26 survey; section scores, with the share who submitted) and how to place a score
 * against it (BigFuture's reach, match and safety). National percentiles are left to
 * /what-is-a-good-sat-score. The worked range (1250–1400) is labelled as made up. Edge case: the
 * plan named the Common Data Set as a second place to look; commondataset.org refuses automated
 * requests (403), so it can't be cited and link-checked, and the post names the federal data
 * instead. No Lyceon claim.
 */
import {
  BIGFUTURE_REACH_MATCH_SAFETY,
  CB_SAT_DATES,
  CB_SCORE_RELEASE_DATES,
  CB_WHICH_SCORES_COLLEGES_USE,
  NCES_COLLEGE_NAVIGATOR,
  NCES_IPEDS_ADMISSIONS_2025,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "middle-50-sat-scores",
  category: "Scores",
  tags: ["sat-scores", "college-admissions"],
  batch: "2026-W51",
  publishAt: "2026-12-18T07:00",
  targetKeyword: "middle 50 sat scores",
  page: {
    title: "Middle 50% SAT Scores: Reading a College's Range | Lyceon",
    description:
      "A college's middle 50% SAT range runs from its 25th to its 75th percentile. Here's where to find it and how to compare your own score with it.",
    h1: "Middle 50% SAT Scores: How to Read a College's Range",
    intro: [
      {
        type: "p",
        text: "Scores from the December 5 SAT come out on December 18. Once you have yours, the most useful comparison is with each college's middle 50% range: the scores of the middle half of its students. Here's how to read one.",
        sources: [CB_SCORE_RELEASE_DATES, BIGFUTURE_REACH_MATCH_SAFETY],
      },
    ],
    sections: [
      {
        heading: "The 25th and 75th percentiles",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The range runs from a college's 25th percentile score to its 75th. A quarter of the students counted scored at or below the low number, and a quarter scored above the high number. The other half falls in between.",
            sources: [BIGFUTURE_REACH_MATCH_SAFETY, NCES_IPEDS_ADMISSIONS_2025],
          },
          {
            type: "p",
            text: "Take a made-up range of 1250 to 1400. A score of 1300 falls inside it. With 1220, you'd be below the 25th percentile, so at least three quarters of the students counted scored higher. With 1450, you'd be above the 75th percentile and ahead of at least three quarters of them.",
            sources: [NCES_IPEDS_ADMISSIONS_2025],
          },
        ],
      },
      {
        heading: "Where to find a college's range",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "BigFuture, College Board's college search, uses each college's 25th and 75th percentiles to sort schools into reach, match and safety.",
            sources: [BIGFUTURE_REACH_MATCH_SAFETY],
          },
          {
            type: "p",
            text: "College Navigator, the federal college search tool from the National Center for Education Statistics, shows a college's 25th, 50th and 75th percentile scores when the college reports them. Its figures are for first-time students who enrolled, separately for Reading and Writing and for Math, along with how many students submitted scores. In the federal survey, colleges report transfer students' scores in a separate table.",
            sources: [NCES_COLLEGE_NAVIGATOR, NCES_IPEDS_ADMISSIONS_2025],
          },
          {
            type: "p",
            text: "Check the year on the figures. College Navigator shows a past fall's entering class, so the range can be a year or two old.",
            sources: [NCES_COLLEGE_NAVIGATOR],
          },
        ],
      },
      {
        heading: "Fine print on the range",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "It counts only the students whose scores were used. At a test-optional college, students who didn't send scores aren't in the range at all. Before you rely on it, check what share of students submitted scores.",
              "Admitted or enrolled. BigFuture describes the range for admitted students. The federal figures count students who enrolled, so the two can differ for the same college.",
              "Best scores or averages. In the federal figures, a college that takes each student's highest section scores across test dates reports that combination. If a college on your list does this, compare its range with your own best scores.",
            ],
            sources: [BIGFUTURE_REACH_MATCH_SAFETY, NCES_IPEDS_ADMISSIONS_2025],
          },
          {
            type: "p",
            text: "Section ranges don't add up to a total range. The students at a college's 25th percentile in Math aren't necessarily the same students at its 25th percentile in Reading and Writing, so adding the two low numbers doesn't give the 25th percentile of total scores. Compare each of your section scores with that section's range.",
            sources: [NCES_IPEDS_ADMISSIONS_2025],
          },
        ],
      },
      {
        heading: "Placing your score",
        level: 2,
        blocks: [
          {
            type: "p",
            text: 'BigFuture calls a college a match for you if your score is within its 25th to 75th percentiles. It labels the college "reach" if your score is below the 25th percentile and "safety" if it\'s above the 75th. A list with some of each is a balanced one.',
            sources: [BIGFUTURE_REACH_MATCH_SAFETY],
          },
          {
            type: "p",
            text: "Each college sets its own score policy, including which scores it considers if you've tested more than once. Check it on the college's admissions website.",
            sources: [CB_WHICH_SCORES_COLLEGES_USE],
          },
          {
            type: "p",
            text: "If you plan to retake, the next SAT is March 6, 2027, and the registration deadline is February 19. To see how your score compares with test takers nationally rather than at one college, read [what's a good SAT score](/what-is-a-good-sat-score).",
            sources: [CB_SAT_DATES],
          },
          {
            type: "links",
            items: [
              {
                label: "What's a good SAT score?",
                href: "/what-is-a-good-sat-score",
              },
              {
                label: "Should you retake the SAT?",
                href: "/blog/should-you-retake-the-sat",
              },
              {
                label: "SAT superscore",
                href: "/blog/sat-superscore",
              },
              {
                label: "SAT practice questions",
                href: "/sat-practice-questions",
              },
            ],
          },
          { type: "cta" },
        ],
      },
    ],
    faq: [
      {
        question: "Is the middle 50% the same as the average SAT score?",
        answer:
          "No. The middle 50% is a range from the 25th to the 75th percentile. The midpoint of a college's scores is the 50th percentile, or median: half the students counted scored above it and half below.",
        sources: [NCES_IPEDS_ADMISSIONS_2025],
      },
      {
        question: "What does the 75th percentile SAT score mean?",
        answer:
          "It's the score above which 25% of the students counted scored. If your score is above a college's 75th percentile, BigFuture calls that college a safety for you.",
        sources: [NCES_IPEDS_ADMISSIONS_2025, BIGFUTURE_REACH_MATCH_SAFETY],
      },
    ],
  },
};

export default post;
