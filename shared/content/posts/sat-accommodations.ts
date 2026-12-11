/**
 * Blog post: SAT accommodations (batch 2026-W51, Monday 2026-12-14).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-09]
 *
 * plain English: how families request testing accommodations from College Board's Services for
 * Students with Disabilities (SSD), the spring 2027 request deadlines (Jan 15, 2027 for the
 * Mar 6 test), what documentation needs to show, the accommodations offered on the SAT and what
 * to do once approved. Every fact is from College Board's accommodations pages; testing times
 * with extended time are College Board's own figures (2 h 14 min × 1.5 = 3 h 21 min; × 2 =
 * 4 h 28 min). No Lyceon claim.
 */
import {
  CB_SAT_DATES,
  CB_SSD_DATES,
  CB_SSD_ELIGIBLE,
  CB_SSD_FAMILIES,
  CB_SSD_FOR_EACH_TEST,
  CB_SSD_SAT,
  CB_WHAT_TO_EXPECT,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-accommodations",
  category: "Planning",
  tags: ["sat-accommodations", "sat-registration"],
  batch: "2026-W51",
  publishAt: "2026-12-14T07:00",
  targetKeyword: "sat accommodations",
  page: {
    title: "SAT Accommodations: How to Request Them | Lyceon",
    description:
      "SAT accommodations need College Board's approval before test day. The request deadline for the March 6, 2027 SAT is January 15. Start with your school.",
    h1: "SAT Accommodations: How to Request Them",
    intro: [
      {
        type: "p",
        text: "Students with a documented disability can take the SAT with accommodations such as extended time or extra breaks. College Board's Services for Students with Disabilities (SSD) has to approve them before test day, and the request has its own deadline. For the March 6, 2027 test, College Board must receive the request and all documentation by January 15, 2027.",
        sources: [CB_SSD_SAT, CB_SSD_DATES],
      },
    ],
    sections: [
      {
        heading: "Deadlines for spring 2027",
        level: 2,
        blocks: [
          {
            type: "table",
            caption: "SAT Weekend accommodations deadlines, spring 2027",
            head: ["Test date", "Request and documentation received by"],
            rows: [
              ["March 6, 2027", "January 15, 2027"],
              ["May 1, 2027", "March 12, 2027"],
              ["June 5, 2027", "April 16, 2027"],
            ],
            sources: [CB_SSD_DATES],
          },
          {
            type: "p",
            text: "College Board says approval can take up to seven weeks, and SSD can't start its review until every required document has arrived. If it asks for more documentation, or a request is sent again, approval can take another seven weeks.",
            sources: [CB_SSD_DATES],
          },
          {
            type: "p",
            text: "The accommodations deadline comes well before the registration deadline. For March 6, it's January 15, five weeks ahead of the February 19 registration deadline.",
            sources: [CB_SSD_DATES, CB_SAT_DATES],
          },
          {
            type: "p",
            text: "Testing at school in the spring? SAT School Day has its own deadlines by testing week, from January 11, 2027 for the week of March 1 to March 8, 2027 for the week of April 26. Ask your school's SSD coordinator which week your school tests. In a statewide testing program, your state's education department publishes the deadlines.",
            sources: [CB_SSD_DATES],
          },
        ],
      },
      {
        heading: "Who needs to request accommodations",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Every student who wants accommodations on the SAT has to request them, including students with an IEP or 504 plan at school. Most students are approved for the same accommodations they get at school.",
            sources: [CB_SSD_ELIGIBLE, CB_SSD_FAMILIES],
          },
          {
            type: "p",
            text: "Ask only for what you'll use on test day. College Board points out that its exams are mostly written tests given in a quiet, structured room, so some school accommodations aren't needed. For a short-term injury such as a broken arm, it suggests waiting until the condition heals if you can.",
            sources: [CB_SSD_FAMILIES],
          },
        ],
      },
      {
        heading: "How to make the request",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Start with your school's SSD coordinator. College Board calls this the fastest route: the coordinator submits the request online, and the family has less paperwork. Families can't use the online system themselves.",
              "If you can't go through the school, the family fills out the paper Student Eligibility Form and sends it with the documentation.",
              "Gather documentation that shows two things: that the student has a disability, and that the student needs each accommodation requested. A doctor's note isn't enough on its own.",
              "Follow up with the school to confirm that every accommodation was requested and every document was sent and up to date.",
            ],
            sources: [CB_SSD_FAMILIES],
          },
        ],
      },
      {
        heading: "Accommodations offered on the SAT",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Most students, including those with accommodations, take the SAT at a test center. These are some of the accommodations a test center can provide:",
            sources: [CB_SSD_SAT],
          },
          {
            type: "ul",
            items: [
              "Time and one-half (+50%). The SAT takes 3 hours and 21 minutes, plus breaks, instead of 2 hours and 14 minutes.",
              "Double time (+100%). The SAT takes 4 hours and 28 minutes, plus breaks.",
              "Extra breaks: two additional 5-minute breaks.",
              "Extended breaks: one 20-minute break, taken when the other students take theirs.",
              "Breaks as needed: a break at any time, for as long as needed within reason.",
              "Text-to-speech, built into Bluebook. Students approved for it bring wired headphones that can't record.",
            ],
            sources: [CB_SSD_SAT],
          },
          {
            type: "p",
            text: "Extended time for reading applies to the whole test, because every section involves reading. Extended time for math applies to the Math section only, and the clock stops during breaks.",
            sources: [CB_SSD_SAT],
          },
          {
            type: "p",
            text: "Some accommodations, such as dictation, a screen reader or a one-to-one setting, can be given only at school. Students approved for these usually test at their own school and should tell the SSD coordinator which dates they plan to test.",
            sources: [CB_SSD_SAT],
          },
        ],
      },
      {
        heading: "After you're approved",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Register for the SAT with your SSD number.",
              "Bring your eligibility letter to every College Board test, even if you've used the same accommodations before.",
              "If you change schools, give the new SSD coordinator your SSD number.",
            ],
            sources: [CB_SSD_FAMILIES],
          },
          {
            type: "p",
            text: "You don't reapply for each test. Approved accommodations stay in place until one year after high school graduation, unless College Board is told they're no longer needed. You only need a new request for different accommodations.",
            sources: [CB_SSD_FOR_EACH_TEST, CB_SSD_SAT],
          },
          {
            type: "p",
            text: "Our guide to [how long the SAT is](/blog/how-long-is-the-sat) shows College Board's sample test-day schedule, including when testing with extended time ends.",
            sources: [CB_WHAT_TO_EXPECT],
          },
          {
            type: "links",
            items: [
              {
                label: "Free SAT practice test",
                href: "/free-sat-practice-test",
              },
              {
                label: "SAT practice questions",
                href: "/sat-practice-questions",
              },
              {
                label: "SAT registration deadlines",
                href: "/blog/sat-registration-deadlines",
              },
            ],
          },
          { type: "cta" },
        ],
      },
    ],
    faq: [
      {
        question:
          "Does an IEP or 504 plan mean my child already has SAT accommodations?",
        answer:
          "No. Students with an IEP or 504 plan still need to request accommodations from College Board, though most are approved for the same accommodations they get at school.",
        sources: [CB_SSD_ELIGIBLE, CB_SSD_FAMILIES],
      },
      {
        question: "What if I miss the accommodations deadline?",
        answer:
          "Send the request as soon as you can. Accommodations approved less than 14 days before the test, or requested after the deadline, may not be ready on test day. Once approved, you can use them on later College Board tests.",
        sources: [CB_SSD_DATES],
      },
      {
        question: "When should a student first request accommodations?",
        answer:
          "College Board suggests requesting them in ninth grade. Once approved, the same accommodations apply through high school without a new request.",
        sources: [CB_SSD_FAMILIES],
      },
    ],
  },
};

export default post;
