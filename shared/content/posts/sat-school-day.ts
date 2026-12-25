/**
 * Blog post: SAT School Day (batch 2026-W53, Monday 2026-12-28).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-23]
 *
 * plain English: what SAT School Day is, how it differs from SAT Weekend (who registers, dates,
 * free score sends, canceling, score release) and how a family finds out whether a school gives
 * it, ahead of the March 1 to April 30, 2027 window. Every fact is College Board's; Weekend dates
 * match shared/sat-test-dates.ts. Four weeks before March 1, 2027 is February 1 (28 days). The
 * post doesn't say School Day is free to families: no College Board page read says so. No Lyceon
 * claim.
 */
import {
  BIGFUTURE_FEE_WAIVERS,
  CB_AWAY_STUDENTS,
  CB_CANCEL_SCHOOL_DAY,
  CB_CANCEL_SCORES,
  CB_SAT_DATES,
  CB_SCHOOL_DAY_COMPARISON,
  CB_SCHOOL_DAY_GUIDE,
  CB_SCORE_RELEASE_DATES,
  CB_SENDING_SCHOOL_DAY,
  CB_SENDING_WEEKEND_SCORES,
  CB_SSD_DATES,
  CB_WHEN_TO_TAKE_SAT,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-school-day",
  category: "Test dates",
  tags: ["sat-school-day", "sat-registration"],
  batch: "2026-W53",
  publishAt: "2026-12-28T07:00",
  targetKeyword: "sat school day",
  page: {
    title: "SAT School Day: How It Works in Spring 2027 | Lyceon",
    description:
      "SAT School Day is the SAT given at your school, during school hours. How it differs from a weekend test, the spring 2027 dates, and what to ask your school.",
    h1: "SAT School Day: How It Works and How It Differs From SAT Weekend",
    intro: [
      {
        type: "p",
        text: "SAT School Day is the SAT given at your own school, during school hours. Your school or district signs you up, so you don't register yourself. The spring 2027 window runs from March 1 to April 30, and your counselor can tell you whether your school takes part.",
        sources: [CB_SAT_DATES, CB_WHEN_TO_TAKE_SAT],
      },
    ],
    sections: [
      {
        heading: "What's the same",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "It's the SAT, on the same 400 to 1600 scale. You take it in the Bluebook app: 54 Reading and Writing questions in 64 minutes, then 44 Math questions in 70 minutes. You prepare for it the way you'd prepare for a weekend test.",
            sources: [CB_SCHOOL_DAY_GUIDE],
          },
        ],
      },
      {
        heading: "What's different from SAT Weekend",
        level: 2,
        blocks: [
          {
            type: "table",
            caption: "SAT School Day and SAT Weekend compared",
            head: ["Feature", "SAT School Day", "SAT Weekend"],
            rows: [
              [
                "Registration",
                "Through your school or district",
                "On your own, in your College Board account",
              ],
              ["Location", "A school", "A test center"],
              [
                "Spring 2027 dates",
                "March 1 to April 30, on your school's date",
                "March 6, May 1 or June 5",
              ],
              [
                "Free score sends (up to 4)",
                "Up to three days after the test",
                "Up to nine days after the test",
              ],
              [
                "Time to cancel scores",
                "Five days, through school staff",
                "One week, in your account",
              ],
            ],
            sources: [
              CB_SCHOOL_DAY_COMPARISON,
              CB_SAT_DATES,
              CB_SCHOOL_DAY_GUIDE,
              CB_SENDING_WEEKEND_SCORES,
              CB_SENDING_SCHOOL_DAY,
              CB_CANCEL_SCHOOL_DAY,
              CB_CANCEL_SCORES,
            ],
          },
          {
            type: "p",
            text: "The score-send window is the easy one to miss. Have your list of colleges ready before test day. After three days, sending scores costs a fee unless you have a fee waiver. Our guide to [sending SAT scores](/blog/send-sat-scores-to-colleges) covers the weekend rules.",
            sources: [CB_SCHOOL_DAY_GUIDE, CB_SENDING_SCHOOL_DAY],
          },
        ],
      },
      {
        heading: "When School Day scores come out",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The release date depends on when your school's answers are submitted. For spring 2027, students get scores on these dates:",
            sources: [CB_SCORE_RELEASE_DATES],
          },
          {
            type: "table",
            caption: "SAT School Day score release dates, spring 2027",
            head: ["Answers submitted by", "Scores available to students"],
            rows: [
              ["March 12", "April 1"],
              ["March 26", "April 15"],
              ["April 9", "April 29"],
              ["April 30", "May 13"],
            ],
            sources: [CB_SCORE_RELEASE_DATES],
          },
          {
            type: "p",
            text: "Even the last of those dates comes before May 21, the registration deadline for the June 5 weekend test, so you can see your scores before you decide on a retake. If the test is part of your state's testing program, the dates may differ. Ask your school.",
            sources: [CB_SCORE_RELEASE_DATES, CB_SAT_DATES],
          },
        ],
      },
      {
        heading: "How to find out if your school offers it",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Ask your counselor or principal. These questions cover what you need to know:",
            sources: [CB_SCHOOL_DAY_GUIDE],
          },
          {
            type: "ul",
            items: [
              "Are we giving the SAT this spring, and to which grades?",
              "What day will I test? Students at one school may test on different days.",
              "Will I use a school device or bring my own? A personal Chromebook isn't allowed.",
              "Is there any cost to us? SAT fee waivers are for weekend tests only.",
              "Will there be a readiness check before test day, where students sign in to Bluebook and finish exam setup?",
            ],
            sources: [CB_SCHOOL_DAY_GUIDE, BIGFUTURE_FEE_WAIVERS],
          },
          {
            type: "p",
            text: "If you need testing accommodations, ask about those first. The request deadline for the first School Day week, March 1 to 5, is January 11, 2027. Our guide to [SAT accommodations](/blog/sat-accommodations) explains how to request them.",
            sources: [CB_SSD_DATES],
          },
        ],
      },
      {
        heading: "If your school doesn't offer it",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "You may be able to test at another school. College Board calls these test takers away students, and the group includes students who learn at home. Contact the other school or its district at least four weeks before the window opens, which means by February 1, 2027. Some districts set an earlier deadline, and some states may not allow away students. Bring a valid photo ID on test day.",
            sources: [CB_AWAY_STUDENTS, CB_SCHOOL_DAY_GUIDE],
          },
          {
            type: "p",
            text: "Or sign up for a weekend date yourself. Registration for March 6 closes February 19. Here's [how to register for the SAT](/blog/how-to-register-for-the-sat).",
            sources: [CB_SAT_DATES],
          },
          {
            type: "links",
            items: [
              {
                label: "Free SAT practice test",
                href: "/free-sat-practice-test",
              },
              {
                label: "Good SAT scores",
                href: "/what-is-a-good-sat-score",
              },
              {
                label: "When to take the SAT",
                href: "/blog/when-to-take-the-sat",
              },
            ],
          },
          { type: "cta" },
        ],
      },
    ],
    faq: [
      {
        question: "Can I take both SAT School Day and SAT Weekend?",
        answer:
          "Yes. A School Day test doesn't stop you from taking the SAT on a Saturday, before or after. You can get only one valid School Day score in each testing window.",
        sources: [CB_WHEN_TO_TAKE_SAT, CB_SCHOOL_DAY_GUIDE],
      },
      {
        question: "Does SAT School Day use up a fee waiver?",
        answer:
          "No. Fee waivers are for weekend testing only. A student who qualifies for one can take the SAT on a School Day and still use the waiver for two weekend tests.",
        sources: [BIGFUTURE_FEE_WAIVERS],
      },
    ],
  },
};

export default post;
