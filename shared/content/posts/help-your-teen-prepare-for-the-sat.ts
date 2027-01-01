/**
 * Blog post: how to help your teen prepare for the SAT (batch 2027-W01, Wednesday 2027-01-06).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2027-01-plan/PLAN.md]
 *       | @implemented [2026-12-30]
 *
 * plain English: what a parent can do without tutoring, in calendar order for the Mar 6 test:
 * pick a date, accommodations by Jan 15, registration by Feb 19 in the student's own account, the
 * device (30 days before Mar 6 is Feb 4), a practice routine, a second practice test two weeks
 * out (Feb 20) and test week (exam setup Mar 1–5; at the center on test morning, 30 minutes early,
 * for a device College Board lends). 59 days before the test (Jan 6 → Mar 6:
 * 25 + 28 + 6 = 59); Jan 15 is 9 days away. Plan's hook-bank angle: Time-poor helper; framing
 * only, no hook copy and no Lyceon claim. Every fact is College Board's; the weekly
 * check-in questions are our own suggestion and say so.
 */
import {
  CB_BLUEBOOK_HOW_TO,
  CB_BLUEBOOK_PRACTICE_TESTS,
  CB_DEVICE_LENDING,
  CB_DEVICE_READINESS,
  CB_FEE_WAIVERS,
  CB_HOW_MANY_TIMES,
  CB_ID_REQUIREMENTS,
  CB_PARENT_GUIDE,
  CB_REGISTERING,
  CB_SAT_DATES,
  CB_SSD_DATES,
  CB_SSD_ELIGIBLE,
  CB_SSD_FAMILIES,
  CB_STUDY_PLAN,
  CB_TEST_FEES,
  CB_WHAT_TO_BRING,
  CB_WHAT_TO_EXPECT,
  CB_WHEN_TO_TAKE_SAT,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "help-your-teen-prepare-for-the-sat",
  category: "Planning",
  tags: ["parents", "sat-planning"],
  batch: "2027-W01",
  publishAt: "2027-01-06T07:00",
  targetKeyword: "how to help your teen prepare for the sat",
  page: {
    title: "How to Help Your Teen Prepare for the SAT | Lyceon",
    description:
      "How to help your teen prepare for the SAT without tutoring them yourself: the dates to watch before March 6, a practice routine and what to do in test week.",
    h1: "How to Help Your Teen Prepare for the SAT Without Tutoring Them",
    intro: [
      {
        type: "p",
        text: "You don't have to teach your teen algebra to help with the SAT. The useful jobs for a parent are smaller: watch the deadlines, protect some practice time and make test week easier. The next SAT is March 6, 2027, 59 days away. Accommodations requests for that date are due by January 15.",
        sources: [CB_SAT_DATES, CB_SSD_DATES],
      },
    ],
    sections: [
      {
        heading: "Dates for the March 6 SAT",
        level: 2,
        blocks: [
          {
            type: "table",
            caption: "What to do before the March 6, 2027 SAT",
            head: ["By", "What needs to happen"],
            rows: [
              [
                "January 15",
                "College Board has your teen's accommodations request and documentation, if they need accommodations",
              ],
              [
                "February 4",
                "Your teen has registered and requested a device, if they need to borrow one from College Board",
              ],
              ["February 19", "Your teen has registered"],
              ["February 20", "They take a second full practice test"],
              [
                "March 1 to 5",
                "They complete exam setup in Bluebook, unless College Board is lending them a device. Then setup happens at the test center on March 6",
              ],
            ],
            note: "February 4 is 30 days before the test and February 20 is two weeks before it.",
            sources: [
              CB_SSD_DATES,
              CB_DEVICE_LENDING,
              CB_SAT_DATES,
              CB_PARENT_GUIDE,
              CB_DEVICE_READINESS,
              CB_WHAT_TO_EXPECT,
            ],
          },
          {
            type: "p",
            text: "If your teen gets extra time or other support at school, start with the first row. An IEP or 504 plan isn't enough on its own. College Board has to approve the request, which the school's SSD coordinator can send. Our guide to [SAT accommodations](/blog/sat-accommodations) covers the steps.",
            sources: [CB_SSD_ELIGIBLE, CB_SSD_FAMILIES],
          },
        ],
      },
      {
        heading: "Pick the test date together",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "March isn't the only choice. The other spring dates are May 1 and June 5. College Board suggests taking the SAT in the spring of junior year and again in the fall of senior year. It says most students study for two to three months first.",
            sources: [CB_SAT_DATES, CB_HOW_MANY_TIMES, CB_WHEN_TO_TAKE_SAT],
          },
          {
            type: "p",
            text: "Put the family calendar next to those dates. Finals, a sports season or a trip can make one of them a poor fit. If your teen hasn't started and the next two months are full, the May 1 test gives them eight more weeks.",
            sources: [CB_WHEN_TO_TAKE_SAT],
          },
        ],
      },
      {
        heading: "Let your teen register",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "For a weekend SAT, College Board says students have to register for themselves. A parent or counselor can't do it for them. It takes about 30 minutes in the student's own College Board account. You can help by having these ready:",
            sources: [CB_REGISTERING],
          },
          {
            type: "ul",
            items: [
              "A photo that meets College Board's requirements.",
              "The $68 fee. If cost is a problem, ask the school counselor about a fee waiver at least one to two weeks before the registration deadline.",
              "Two or three test centers you could get to. Not every center has open seats.",
            ],
            sources: [CB_REGISTERING, CB_TEST_FEES, CB_FEE_WAIVERS],
          },
          {
            type: "p",
            text: "If your teen's school gives the test on a [SAT School Day](/blog/sat-school-day), the school or district handles registration instead.",
            sources: [CB_SAT_DATES],
          },
        ],
      },
      {
        heading: "Check the device early",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The SAT is taken in an app called Bluebook. It runs on a Windows laptop or tablet, a Mac laptop, an iPad or a school-managed Chromebook. It doesn't run on a personal Chromebook or a phone. College Board says to download it at least 30 days before test day, which leaves time to find another device. See our [SAT device requirements](/blog/sat-device-requirements) for the details.",
            sources: [CB_DEVICE_READINESS],
          },
        ],
      },
      {
        heading: "Set a practice routine",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The timeline in College Board's guide for parents starts two months before test day, which is January 6 for the March 6 test. It recommends a full-length practice test in Bluebook first, then 15 to 30 minutes a day of review and practice.",
            sources: [CB_PARENT_GUIDE, CB_SAT_DATES],
          },
          {
            type: "p",
            text: "For the practice test, set aside a morning. Clear a table, turn the TV off and ask your teen to finish in one sitting, as they will on test day. The Bluebook tests are free, timed like the real one and scored.",
            sources: [
              CB_BLUEBOOK_HOW_TO,
              CB_BLUEBOOK_PRACTICE_TESTS,
              CB_WHAT_TO_EXPECT,
            ],
          },
          {
            type: "p",
            text: "For the daily part, agree on a time that already works, such as right after dinner, and let your teen choose what to work on from their results. Then check in once a week. These questions are our suggestions, and you don't need to know any SAT content to ask them:",
            sources: [CB_STUDY_PLAN],
          },
          {
            type: "ul",
            items: [
              "Which kind of question are you working on this week?",
              "What did you miss, and do you know why?",
              "Is the time we picked still working?",
            ],
            sources: [CB_STUDY_PLAN],
          },
          {
            type: "p",
            text: "Give the second question the most time. College Board suggests that students work out why they missed each one. Did they misread it, or do they need to review the skill? Notes on the reasons help them spot patterns.",
            sources: [CB_STUDY_PLAN],
          },
        ],
      },
      {
        heading: "Keep test week calm",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Between one and five days before the test, your teen completes exam setup in Bluebook, which creates the admission ticket. Print it or have them email it to themselves.",
              "The night before, check the bag. It needs the charged device, the ticket, a physical photo ID and something to write with. A calculator is optional, because Bluebook has one. Then make sure your teen gets a good night's sleep, as College Board's guide for parents asks.",
              "That morning, make breakfast and leave early. Check the ticket for the arrival time. Doors usually open at 7:45 AM and close at 8 AM. Nobody is admitted once testing has started.",
            ],
            sources: [
              CB_DEVICE_READINESS,
              CB_WHAT_TO_BRING,
              CB_PARENT_GUIDE,
              CB_WHAT_TO_EXPECT,
            ],
          },
          {
            type: "p",
            text: "Test day works differently if College Board is lending your teen a device. There's no setup to do at home and no ticket to pack. The device will be waiting at the test center. Your teen should arrive at 7:15 AM, 30 minutes before the usual check-in, to pick it up, sign in, complete exam setup and get the ticket.",
            sources: [CB_DEVICE_LENDING, CB_WHAT_TO_EXPECT],
          },
          {
            type: "p",
            text: "Look at the photo ID now. A school ID from last school year stopped being valid for the SAT after December 31, 2026. Your teen needs this year's school ID or another ID on College Board's list.",
            sources: [CB_ID_REQUIREMENTS],
          },
          {
            type: "links",
            items: [
              {
                label: "Free SAT practice test",
                href: "/free-sat-practice-test",
              },
              {
                label: "How to register for the SAT",
                href: "/blog/how-to-register-for-the-sat",
              },
              {
                label: "What to bring to the SAT",
                href: "/blog/what-to-bring-to-the-sat",
              },
              {
                label: "Good SAT scores",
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
        question: "Can I register my child for the SAT?",
        answer:
          "No. College Board says students need to register for themselves, and a parent or counselor can't do it for them. You can help while they do it.",
        sources: [CB_REGISTERING],
      },
      {
        question: "How much should my teen study for the SAT each day?",
        answer:
          "College Board's guide for parents recommends 15 to 30 minutes a day, starting about two months before the test, after a first full-length practice test.",
        sources: [CB_PARENT_GUIDE],
      },
    ],
  },
};

export default post;
