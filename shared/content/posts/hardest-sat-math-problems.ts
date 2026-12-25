/**
 * Blog post: the hardest SAT Math problems (batch 2026-W52, Wednesday 2026-12-23).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2026-12-plan/PLAN.md]
 *       | @implemented [2026-12-16]
 *
 * plain English: where the hardest Math questions sit (each module runs easiest to hardest;
 * Assessment Framework v4 p. 70), what College Board says students in the top Math band
 * (680–800) can typically do (Skills Insight, July 2026, pp. 27–28), five original problems in
 * those skills with worked answers, and how to work them (Desmos, the student-produced response
 * entry rules, the Student Question Bank's difficulty filter). 73 days before the Mar 6 test
 * (Dec 23 → Mar 6: 8 + 31 + 28 + 6 = 73). Plan's hook-bank angle: Retaker (the reader has a Dec 5
 * score back); framing only, no hook copy and no Lyceon claim. Every problem is written for this
 * post; no official question is reproduced. Answers recomputed: c = 9 (36 − 4c = 0); k = 5
 * (second equation is twice the first); mean 180 → 225 over 9 values = 25, median unchanged;
 * radius 6 ((x − 4)² + (y + 3)² = 11 + 16 + 9 = 36); cos B = sin A = 0.6.
 */
import {
  CB_ASSESSMENT_FRAMEWORK,
  CB_BLUEBOOK_TEST_DIRECTIONS,
  CB_CALCULATOR,
  CB_QUESTION_BANK,
  CB_SAT_DATES,
  CB_SCORE_RELEASE_DATES,
  CB_SKILLS_INSIGHT,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "hardest-sat-math-problems",
  category: "Math",
  tags: ["sat-math", "advanced-math"],
  batch: "2026-W52",
  publishAt: "2026-12-23T07:00",
  targetKeyword: "hardest sat math problems",
  page: {
    title: "Hardest SAT Math Problems: What Makes Them Hard | Lyceon",
    description:
      "What the hardest SAT Math questions ask, from unknown constants to circle equations, with five original problems, worked answers and how to approach each one.",
    h1: "The Hardest SAT Math Problems and How to Work Them",
    intro: [
      {
        type: "p",
        text: "Scores from the December 5 SAT came out on December 18. If you already get the easier Math questions right, the hardest ones are the next set to practice. The next test is March 6, 2027, 73 days away. Here's what College Board says top scorers can do, with problems we wrote for practice.",
        sources: [CB_SCORE_RELEASE_DATES, CB_SAT_DATES, CB_SKILLS_INSIGHT],
      },
    ],
    sections: [
      {
        heading: "Question order and format",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The Math section has two modules. Each one mixes easy, medium and hard questions from all four content areas, arranged from easiest to hardest. The second module is harder or easier on average, depending on how you did in the first. Either way, the hardest questions in a module tend to come near its end.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "About a quarter of Math questions have no answer choices. You work out the answer and type it in. About 30% are set in a context, such as science, social studies or a real-world situation. The rest are plain math.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "What top scorers can do",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board's Skills Insight describes what students in each Math score band can typically do. For the top band, 680 to 800, the list includes:",
            sources: [CB_SKILLS_INSIGHT],
          },
          {
            type: "ul",
            items: [
              "Solving problems with one or more nonlinear equations to find the value of an unknown constant.",
              "Connecting equations, graphs and tables of linear relationships when the equations contain constants written as letters.",
              "Solving a complex equation or formula for one variable.",
              "Working out how the mean, median and range change when a data set changes.",
              "Circle problems with arcs, sectors and tangents, and the link between the sine and cosine of complementary angles.",
            ],
            sources: [CB_SKILLS_INSIGHT],
          },
          {
            type: "p",
            text: "The band below, 610 to 670, adds problems with several steps using ratios, rates and percentages, and finding how many solutions a system of linear equations has. Many of these skills take several steps, or ask you to reason about letters that stand for numbers you aren't given.",
            sources: [CB_SKILLS_INSIGHT],
          },
        ],
      },
      {
        heading: "Practice problems",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "We wrote these to match the skills above. Try each before reading the answer.",
            sources: [CB_SKILLS_INSIGHT],
          },
          {
            type: "p",
            text: "1. The equation x² − 6x + c = 0 has exactly one real solution. What's c? Answer: 9. A quadratic has exactly one real solution when b² − 4ac = 0. Here that's 36 − 4c = 0, so c = 9. Check: x² − 6x + 9 = (x − 3)².",
            sources: [CB_SKILLS_INSIGHT],
          },
          {
            type: "p",
            text: "2. The system 3x + k·y = 12 and 6x + 10y = 24 has infinitely many solutions. What's k? Answer: 5. A pair of linear equations has infinitely many solutions when one equation is a multiple of the other. The second equation's x term and constant are twice the first's, so 10 must be twice k.",
            sources: [CB_SKILLS_INSIGHT],
          },
          {
            type: "p",
            text: "3. A list of 9 numbers has a mean of 20. The largest, 40, is changed to 85. What happens to the mean and the median? Answer: the mean goes up to 25, and the median stays the same. The total rises from 180 to 225, so the mean is 225 ÷ 9 = 25, while the median is unchanged because only the largest value changed and it's still the largest.",
            sources: [CB_SKILLS_INSIGHT],
          },
          {
            type: "p",
            text: "4. A circle in the xy-plane has the equation x² + y² − 8x + 6y = 11. What's its radius? Answer: 6. Complete the square for x and for y: (x − 4)² + (y + 3)² = 11 + 16 + 9 = 36. The radius is the square root of 36.",
            sources: [CB_SKILLS_INSIGHT],
          },
          {
            type: "p",
            text: "5. In a right triangle, A and B are the two acute angles, and sin A = 0.6. What's cos B? Answer: 0.6. A and B add up to 90 degrees, and the sine of an angle equals the cosine of its complement.",
            sources: [CB_SKILLS_INSIGHT],
          },
        ],
      },
      {
        heading: "How to work them",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              'Turn the condition into an equation. "Exactly one solution" and "infinitely many solutions" each point to a specific test, as problems 1 and 2 show.',
              "Use the calculator. A Desmos graphing calculator is built into Bluebook, and you can use it on any Math question. Graphing problem 4's circle is a quick way to check the radius.",
              "Don't get stuck early. Bluebook lets you move around a module and flag questions to come back to, so leave time for the hard ones at the end.",
            ],
            sources: [CB_CALCULATOR, CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "When you type in an answer, Bluebook's directions set the rules:",
            sources: [CB_BLUEBOOK_TEST_DIRECTIONS],
          },
          {
            type: "ul",
            items: [
              "Up to 5 characters for a positive answer, or 6 for a negative one, counting the minus sign.",
              "A fraction that doesn't fit goes in as a decimal.",
              "No symbols such as % or $.",
              "When more than one answer is correct, enter just one of them.",
            ],
            sources: [CB_BLUEBOOK_TEST_DIRECTIONS],
          },
          {
            type: "p",
            text: "To practice at this level, College Board's Student Question Bank lets you filter Math questions by content area, skill and difficulty.",
            sources: [CB_QUESTION_BANK],
          },
          {
            type: "links",
            items: [
              {
                label: "SAT Advanced Math practice questions",
                href: "/sat-practice-questions/math/advanced-math",
              },
              {
                label: "SAT math formulas",
                href: "/blog/sat-math-formulas",
              },
              {
                label: "Using Desmos on the SAT",
                href: "/blog/desmos-on-the-sat",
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
        question: "Are the hardest SAT Math questions always at the end?",
        answer:
          "They tend to be. Within each Math module, questions are arranged from easiest to hardest. A few pretest questions, which don't count toward your score, can appear anywhere in a module.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
      {
        question: "Can I use a calculator on the hardest questions?",
        answer:
          "Yes. You can use a calculator on every Math question, and a Desmos graphing calculator is built into Bluebook.",
        sources: [CB_CALCULATOR],
      },
    ],
  },
};

export default post;
