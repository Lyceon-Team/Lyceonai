/**
 * Blog post: canceling SAT scores (batch 2026-W50, Monday 2026-12-07).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-02]
 *
 * plain English: two days after the Dec 5 test, with its cancellation deadline on Dec 12: how
 * to cancel in My SAT, what a cancellation does, and the alternatives College Board offers for
 * keeping a score from a college (Score Choice, changing free sends within nine days). Sending
 * scores and superscoring are the 2026-W47 and 2026-W48 posts', linked rather than repeated.
 * Every fact is College Board's; no Lyceon claim.
 */
import {
  CB_BLUEBOOK_PRACTICE_TESTS,
  CB_CANCEL_SCORES,
  CB_SAT_DATES,
  CB_SAT_STUDENT_GUIDE,
  CB_SCORE_RELEASE_DATES,
  CB_SECURITY_UPDATE,
  CB_SUPERSCORE,
  CB_WHICH_SCORES_COLLEGES_USE,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "cancel-sat-scores",
  category: "Scores",
  tags: ["sat-scores", "sat-dates"],
  batch: "2026-W50",
  publishAt: "2026-12-07T07:00",
  targetKeyword: "cancel sat scores",
  page: {
    title: "How to Cancel SAT Scores, and When Not To | Lyceon",
    description:
      "You can cancel SAT scores until 11:59 PM ET one week after the test, before you see them. How to do it in My SAT, and what to weigh first.",
    h1: "How to Cancel SAT Scores, and Whether You Should",
    intro: [
      {
        type: "p",
        text: "The deadline to cancel scores from the Saturday, December 5 SAT is 11:59 PM Eastern time on Saturday, December 12. That's six days before you'd see them, since December 5 scores are scheduled for release on Friday, December 18. Once you cancel, you can't undo it.",
        sources: [CB_CANCEL_SCORES, CB_SCORE_RELEASE_DATES],
      },
    ],
    sections: [
      {
        heading: "How to cancel in My SAT",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Go to mysat.collegeboard.org and sign in.",
              "Under My Scores, find the date you tested.",
              "Click Unsure about scores?",
              "Agree to the Cancellation of SAT Scores Agreement, then follow the instructions to finish.",
            ],
            sources: [CB_CANCEL_SCORES],
          },
          {
            type: "p",
            text: "You can cancel as soon as you leave the test center. These steps are for SAT Weekend. If you took the SAT on a school day, College Board has separate instructions.",
            sources: [CB_CANCEL_SCORES],
          },
          {
            type: "p",
            text: "Sign in well before the deadline. Since College Board's recent [security incident](/blog/college-board-security-incident), signing in asks for a one-time code sent by email or text, and some accounts need a new password first, set with Forgot Password on CollegeBoard.org. If your account was disabled, College Board's Contact Us page has a Submit Request option. Pick the Login Assistance topic and describe the issue as Disabled Account Assistance.",
            sources: [CB_SECURITY_UPDATE],
          },
        ],
      },
      {
        heading: "What canceling does",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Your scores from that date are never reported, to you or to any college.",
              "No score reports for that test date are sent, including the free ones you chose when you registered.",
              "It's final. A cancellation can't be reversed after you submit it.",
            ],
            sources: [CB_CANCEL_SCORES, CB_SAT_STUDENT_GUIDE],
          },
          {
            type: "p",
            text: "Because the deadline comes before scores are released, you decide from how the test felt, not from a number.",
            sources: [CB_CANCEL_SCORES, CB_SCORE_RELEASE_DATES],
          },
        ],
      },
      {
        heading: "Other ways to keep a score from a college",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "You have other ways to control who sees a score. When you pay to send scores, Score Choice lets you pick which test dates each college receives. Some colleges and scholarship programs require all your scores, so check their policies before you rely on it.",
            sources: [CB_SAT_STUDENT_GUIDE],
          },
          {
            type: "p",
            text: "Free score sends work differently. Recipients you named when you registered can be changed without a fee until 9 days after the test. For December 5, that's Monday, December 14. Those reports include only your December 5 scores, and Score Choice doesn't apply to them. That window also closes before scores come out.",
            sources: [CB_SAT_STUDENT_GUIDE, CB_SCORE_RELEASE_DATES],
          },
          {
            type: "p",
            text: "College Board says most colleges consider your best section scores across test dates, and that colleges don't look unfavorably on retaking. Each college sets its own policy, so look it up on the college's admissions site. Our post on [superscoring](/blog/sat-superscore) walks through an example.",
            sources: [CB_WHICH_SCORES_COLLEGES_USE, CB_SUPERSCORE],
          },
        ],
      },
      {
        heading: "If you cancel, the next test",
        level: 2,
        blocks: [
          {
            type: "table",
            caption: "The next SAT Weekend test",
            head: [
              "Test date",
              "Registration deadline",
              "Late deadline",
              "Scores released",
            ],
            rows: [
              [
                "Saturday, March 6, 2027",
                "Friday, February 19, 2027",
                "Tuesday, February 23, 2027",
                "Friday, March 19, 2027",
              ],
            ],
            note: "College Board deadlines close at 11:59 PM Eastern time.",
            sources: [CB_SAT_DATES, CB_SCORE_RELEASE_DATES],
          },
          {
            type: "p",
            text: "That's 13 weeks from December 5. A full-length practice test in Bluebook is scored and timed like the real test, so it shows where to spend those weeks.",
            sources: [CB_SAT_DATES, CB_BLUEBOOK_PRACTICE_TESTS],
          },
          {
            type: "links",
            items: [
              {
                label: "Should you retake the SAT?",
                href: "/blog/should-you-retake-the-sat",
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
        question: "What's the deadline to cancel December 5 SAT scores?",
        answer:
          "The deadline is 11:59 PM Eastern time on Saturday, December 12, one week after the test.",
        sources: [CB_CANCEL_SCORES],
      },
      {
        question: "Can I get canceled SAT scores back?",
        answer:
          "No. College Board says that once a cancellation is submitted, the scores can't be reinstated or reported to you or to any college.",
        sources: [CB_CANCEL_SCORES],
      },
    ],
  },
};

export default post;
