/**
 * Blog post: when to take the SAT (batch 2026-W50, Friday 2026-12-11).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-02]
 *
 * plain English: 85 days before the Mar 6 test: College Board's advice (spring of junior year,
 * a fall retake, 2 to 3 months of study), the spring 2027 dates with their deadlines and score
 * release dates, the anticipated fall 2027 dates, SAT School Day, and the other things to weigh
 * when picking a date. Registration steps and deadlines in detail are the 2026-W43 and 2026-W47
 * posts'. Every SAT date comes from shared/sat-test-dates.ts and College Board's pages; no
 * Lyceon claim.
 */
import {
  CB_HOW_MANY_TIMES,
  CB_SAT_DATES,
  CB_SCORE_RELEASE_DATES,
  CB_SENDING_WEEKEND_SCORES,
  CB_WHAT_SCORES_MEAN,
  CB_WHEN_TO_TAKE_SAT,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "when-to-take-the-sat",
  category: "Planning",
  tags: ["sat-dates", "sat-registration"],
  batch: "2026-W50",
  publishAt: "2026-12-11T07:00",
  targetKeyword: "when to take the sat",
  page: {
    title: "When to Take the SAT: Choosing Test Dates | Lyceon",
    description:
      "College Board suggests taking the SAT in spring of junior year and again in the fall. The 2027 test dates, deadlines and score release dates to plan around.",
    h1: "When Should You Take the SAT?",
    intro: [
      {
        type: "p",
        text: "College Board recommends taking the SAT at least twice: first in the spring of junior year, then again in the fall of senior year. If you take it only once, it suggests the spring of junior year. The next test is Saturday, March 6, 2027, so this is a good week to pick your dates.",
        sources: [CB_HOW_MANY_TIMES, CB_WHEN_TO_TAKE_SAT, CB_SAT_DATES],
      },
    ],
    sections: [
      {
        heading: "Spring 2027 for your first test",
        level: 2,
        blocks: [
          {
            type: "table",
            caption: "SAT Weekend dates, spring 2027",
            head: [
              "Test date",
              "Register by",
              "Late deadline",
              "Scores released",
            ],
            rows: [
              ["March 6", "February 19", "February 23", "March 19"],
              ["May 1", "April 16", "April 20", "May 14"],
              ["June 5", "May 21", "May 25", "June 21"],
            ],
            note: "All dates 2027. Deadlines close at 11:59 PM Eastern time. Late registration costs extra.",
            sources: [CB_SAT_DATES, CB_SCORE_RELEASE_DATES],
          },
          {
            type: "p",
            text: "College Board suggests picking your first date from March, May or June, and setting aside 2 to 3 months to study. From today, March 6 is 12 weeks away and May 1 is 20 weeks away, so either leaves that much time if you start soon.",
            sources: [CB_WHEN_TO_TAKE_SAT, CB_SAT_DATES],
          },
          {
            type: "p",
            text: "If you need to borrow a testing device from College Board, register and request it at least 30 days before test day.",
            sources: [CB_SAT_DATES],
          },
        ],
      },
      {
        heading: "Fall 2027 for a retake",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "For a retake in the fall of senior year, College Board lists anticipated 2027-28 test dates of August 28, September 18, October 9, November 6 and December 4, 2027. It hasn't published deadlines or score release dates for them yet.",
            sources: [CB_SAT_DATES],
          },
          {
            type: "p",
            text: "Work back from each college's application deadline. Scores you order after they're released are usually sent within 5 to 10 business days of the order, so leave room between score release and the deadline.",
            sources: [CB_SENDING_WEEKEND_SCORES],
          },
          {
            type: "p",
            text: "Your spring score report helps you plan the gap. Its Knowledge and Skills section shows how you did in each content area, so you know what to study before the retake. Our guide to [the SAT score report](/blog/sat-score-report-explained) explains each part.",
            sources: [CB_WHAT_SCORES_MEAN],
          },
        ],
      },
      {
        heading: "SAT School Day",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Many schools give the SAT during school hours. The school or district handles registration, and spring 2027 School Day testing runs from March 1 to April 30. Ask your counselor whether your school takes part.",
            sources: [CB_SAT_DATES, CB_WHEN_TO_TAKE_SAT],
          },
          {
            type: "p",
            text: "A School Day test and a weekend test work together. If you've taken the SAT on a Saturday, you can retake it on a School Day, and the other way around.",
            sources: [CB_WHEN_TO_TAKE_SAT],
          },
        ],
      },
      {
        heading: "Other things to weigh",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Test center seats. Not every center is open on every date, so register early if you want a particular one.",
              "Your own calendar. Sports, family plans and vacations can rule out some dates.",
              "The ACT. College Board and ACT never give their tests on the same day, so taking both is possible.",
              "PSAT results. If you took the PSAT/NMSQT, use those scores to decide what to study first.",
            ],
            sources: [CB_WHEN_TO_TAKE_SAT],
          },
          {
            type: "links",
            items: [
              {
                label: "SAT registration deadlines",
                href: "/blog/sat-registration-deadlines",
              },
              {
                label: "SAT vs. ACT",
                href: "/blog/sat-vs-act",
              },
              {
                label: "Free SAT practice test",
                href: "/free-sat-practice-test",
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
        question: "How many times can you take the SAT?",
        answer:
          "As many times as you want. College Board recommends at least twice, in the spring of junior year and the fall of senior year.",
        sources: [CB_HOW_MANY_TIMES],
      },
      {
        question: "How long should you study before the SAT?",
        answer:
          "College Board says most students study for 2 to 3 months before their test date.",
        sources: [CB_WHEN_TO_TAKE_SAT],
      },
    ],
  },
};

export default post;
