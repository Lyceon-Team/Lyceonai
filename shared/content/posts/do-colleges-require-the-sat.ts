/**
 * Blog post: do colleges require the SAT? (batch 2026-W52, Friday 2026-12-25).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-16]
 *
 * plain English: for parents in application season. The four testing policies as BigFuture
 * defines them (test optional, test flexible, test blind; test required from College Board's
 * list of colleges that require scores), the exceptions inside a test-optional policy, how to
 * check one college's current policy (its admissions site; the Application Requirements on its
 * BigFuture profile, shown with one profile of each kind as the source), and how BigFuture
 * suggests deciding whether to send a score. No college is named in the copy and no count of
 * colleges is given: College Board says its list "changes frequently". 71 days before the Mar 6
 * test (Dec 25 → Mar 6: 6 + 31 + 28 + 6 = 71). No Lyceon claim.
 */
import {
  BIGFUTURE_COLLEGES_REQUIRING_SAT,
  BIGFUTURE_PROFILE_CONSIDERED,
  BIGFUTURE_PROFILE_REQUIRED,
  BIGFUTURE_TEST_OPTIONAL,
  CB_SAT_DATES,
  CB_SCORE_RELEASE_DATES,
  CB_SENDING_WEEKEND_SCORES,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "do-colleges-require-the-sat",
  category: "Planning",
  tags: ["college-admissions", "sat-scores"],
  batch: "2026-W52",
  publishAt: "2026-12-25T07:00",
  targetKeyword: "do colleges require the sat",
  page: {
    title: "Do Colleges Require the SAT? Testing Policies | Lyceon",
    description:
      "Some colleges require SAT or ACT scores, many are test optional and some won't look at scores at all. How to check a college's policy and decide what to send.",
    h1: "Do Colleges Require the SAT? How to Check Each College's Policy",
    intro: [
      {
        type: "p",
        text: "Some colleges require SAT or ACT scores, and many don't. Policies also change from year to year, so last year's answer may not hold. With December 5 scores out since December 18, here's how to read a college's testing policy and decide whether to send a score.",
        sources: [
          BIGFUTURE_TEST_OPTIONAL,
          BIGFUTURE_COLLEGES_REQUIRING_SAT,
          CB_SCORE_RELEASE_DATES,
        ],
      },
    ],
    sections: [
      {
        heading: "Testing policies, defined",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Test required: every applicant sends SAT or ACT scores. College Board keeps a list of colleges that require scores and says it changes frequently.",
              "Test optional: most applicants choose whether to send scores. BigFuture says that if you don't send them, it won't be counted against you.",
              "Test flexible: you may be able to meet the requirement with a different test, such as AP Exams.",
              "Test blind: the college won't look at test scores for admission, even if you send them.",
            ],
            sources: [
              BIGFUTURE_TEST_OPTIONAL,
              BIGFUTURE_COLLEGES_REQUIRING_SAT,
            ],
          },
          {
            type: "p",
            text: "BigFuture says most colleges are now test optional, but some have gone back to requiring scores.",
            sources: [BIGFUTURE_TEST_OPTIONAL],
          },
        ],
      },
      {
        heading: "Fine print in a test-optional policy",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Test optional doesn't always mean optional for everyone, or for every purpose. BigFuture lists some of the exceptions:",
            sources: [BIGFUTURE_TEST_OPTIONAL],
          },
          {
            type: "ul",
            items: [
              "Some colleges let you skip scores only if your GPA or class rank meets a minimum.",
              "Some still ask for scores from home-schooled or international students.",
              "Some require scores for specific programs or majors, such as combined bachelor's and master's programs.",
              "Some test-optional or test-blind colleges use scores for scholarships, course placement or advising. Many test-optional colleges also ask for scores once a student enrolls.",
            ],
            sources: [BIGFUTURE_TEST_OPTIONAL],
          },
        ],
      },
      {
        heading: "How to check a college's policy",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Go to the source. BigFuture's advice is to confirm each college's current policy on its own website or by calling its admissions office. Read the whole policy, including what it says about scholarships and financial aid.",
            sources: [BIGFUTURE_TEST_OPTIONAL],
          },
          {
            type: "p",
            text: "BigFuture's college profiles give a quick first look. On a college's Admissions tab, the Application Requirements list shows how the college treats SAT/ACT scores. Purdue's list says Required. The University of Vermont's says Considered if submitted.",
            sources: [BIGFUTURE_PROFILE_REQUIRED, BIGFUTURE_PROFILE_CONSIDERED],
          },
          {
            type: "p",
            text: "Check again before you apply. BigFuture notes that some colleges change their policies over the summer and suggests checking back in the fall.",
            sources: [BIGFUTURE_TEST_OPTIONAL],
          },
        ],
      },
      {
        heading: "Deciding whether to send a score",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "At a test-optional college, the choice is yours. BigFuture suggests comparing your score with the college's score range. If yours is similar or higher, send it. If it's lower, think about whether it shows something the rest of the application doesn't. A school counselor can help with a close call.",
            sources: [BIGFUTURE_TEST_OPTIONAL],
          },
          {
            type: "p",
            text: "Colleges only see scores you send, and you choose which test dates to send.",
            sources: [BIGFUTURE_TEST_OPTIONAL, CB_SENDING_WEEKEND_SCORES],
          },
          {
            type: "p",
            text: "If your student hasn't tested yet, or wants another try, the next SAT is March 6, 2027. The registration deadline is February 19, 2027.",
            sources: [CB_SAT_DATES],
          },
          {
            type: "links",
            items: [
              {
                label: "Middle 50% SAT scores",
                href: "/blog/middle-50-sat-scores",
              },
              {
                label: "Sending SAT scores to colleges",
                href: "/blog/send-sat-scores-to-colleges",
              },
              {
                label: "How SAT superscoring works",
                href: "/blog/sat-superscore",
              },
              {
                label: "What counts as a good SAT score",
                href: "/what-is-a-good-sat-score",
              },
            ],
          },
          { type: "cta" },
        ],
      },
    ],
    faq: [
      {
        question: "What does test blind mean?",
        answer:
          "A test-blind college won't look at SAT or ACT scores for admission, even if you send them. Some still use scores for other things, such as course placement.",
        sources: [BIGFUTURE_TEST_OPTIONAL],
      },
      {
        question: "Does test optional mean scores don't matter?",
        answer:
          "A test-optional college won't count it against you if you don't send scores. It still accepts the scores students choose to send, and some colleges use them for scholarships or placement.",
        sources: [BIGFUTURE_TEST_OPTIONAL],
      },
    ],
  },
};

export default post;
