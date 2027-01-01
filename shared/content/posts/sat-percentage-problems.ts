/**
 * Blog post: SAT percentage problems (batch 2027-W01, Friday 2027-01-08).
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §3A, §4, §5, §8; content/batches/2027-01-plan/PLAN.md]
 *       | @implemented [2026-12-30]
 *
 * plain English: percentages as a Problem-Solving and Data Analysis skill (Assessment Framework
 * v4 pp. 91–92, 95, 190; Skills Insight p. 31): percent of a quantity, percent change, successive
 * changes and reversing a change, 57 days before the Mar 6 test (Jan 8 → Mar 6: 23 + 28 + 6 = 57).
 * Every problem is written for this post; no official question is reproduced. Answers recomputed:
 * 36 ÷ 0.45 = 80; 1,500 ÷ 12,500 = 12%; 1,000 ÷ 400 = 250%; 1.2 × 0.8 = 0.96; 0.7 × 1.08 = 0.756;
 * 68 ÷ 0.85 = 80. Slips: 0.45 × 36 = 16.2; 1,500 ÷ 14,000 ≈ 10.7%; 68 × 1.15 = 78.20. No Lyceon
 * claim.
 */
import {
  CB_ASSESSMENT_FRAMEWORK,
  CB_BLUEBOOK_TEST_DIRECTIONS,
  CB_CALCULATOR,
  CB_MATH_OVERVIEW,
  CB_QUESTION_BANK,
  CB_SAT_DATES,
  CB_SKILLS_INSIGHT,
} from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const post: ScheduledPostSpec = {
  slug: "sat-percentage-problems",
  category: "Math",
  tags: ["sat-math", "problem-solving-and-data-analysis"],
  batch: "2027-W01",
  publishAt: "2027-01-08T07:00",
  targetKeyword: "sat percentage problems",
  page: {
    title: "SAT Percentage Problems, With Worked Answers | Lyceon",
    description:
      "How to solve SAT percentage problems, from a simple percentage of a number to changes in a row and working backward, with original examples and worked answers.",
    h1: "SAT Percentage Problems and How to Solve Them",
    intro: [
      {
        type: "p",
        text: "To solve an SAT percentage problem, turn the percentage into a number you can multiply or divide by. First, though, work out which amount it's a percentage of. We wrote the six problems on this page for practice. The next SAT is March 6, 2027, 57 days away.",
        sources: [CB_ASSESSMENT_FRAMEWORK, CB_SAT_DATES],
      },
    ],
    sections: [
      {
        heading: "What the SAT asks",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Percentages is one of seven skills in Problem-Solving and Data Analysis, a content area with 5 to 7 of the 44 Math questions. College Board lists discounts, interest, taxes and tips among the settings, along with increases, decreases and percentages of 100% or more.",
            sources: [CB_ASSESSMENT_FRAMEWORK, CB_MATH_OVERVIEW],
          },
          {
            type: "p",
            text: "The questions range widely in difficulty. In College Board's description of what students at each score level can do, simple percentage problems are in the lowest Math band, and problems with several steps are in the 610 to 670 band.",
            sources: [CB_SKILLS_INSIGHT],
          },
        ],
      },
      {
        heading: "Turn the percentage into a multiplier",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board expects you to know how a percentage change relates to a growth factor, such as 5% and 1.05. The growth factor is the number you multiply the starting amount by.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "table",
            caption: "Percentages as multipliers",
            head: ["The problem says", "Multiply by"],
            rows: [
              ["35% of x", "0.35"],
              ["x increased by 5%", "1.05"],
              ["x decreased by 5%", "0.95"],
              ["x increased by 100%", "2"],
              ["x increased by 250%", "3.5"],
            ],
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Percentage of a quantity",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "1. A choir has 36 sopranos, who make up 45% of its members. How many members does the choir have? Answer: 80. The 45% is of the whole choir, which is what you don't know, so 0.45x = 36 and x = 36 ÷ 0.45 = 80. Watch for: taking 45% of 36, which gives 16.2. The whole choir can't be smaller than its soprano section.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Percentage increase and decrease",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "Percentage change is the amount of change divided by the starting value, times 100.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "2. A town's population grew from 12,500 to 14,000. By what percentage did it grow? Answer: 12%. The change is 1,500, and 1,500 ÷ 12,500 = 0.12. Watch for: dividing by the new value. 1,500 ÷ 14,000 is about 10.7%.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "3. A video had 400 views on Monday and 1,400 on Friday. By what percentage did the number of views increase? Answer: 250%. The change is 1,000, and 1,000 ÷ 400 = 2.5. Watch for: 350%. Friday's number is 350% of Monday's, but the increase is only the part added.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "One change after another",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The second percentage applies to the new amount, not the first one. Multiply the multipliers.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "4. A store raises the price of a jacket by 20%, then takes 20% off the new price. How does the final price compare with the original? Answer: it's 4% lower. 1.20 × 0.80 = 0.96. The jacket costs 96% of what it did. Watch for: deciding that the two changes cancel out. The 20% taken off is 20% of a bigger number.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "5. A coat with a price of p dollars is marked down 30%, and then 8% sales tax is added to the lower price. Which expression gives the total cost? Answer: 0.756p. Multiply 0.70 by 1.08. Watch for: 0.78p, which comes from subtracting 30%, adding 8% and calling it 22% off.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "College Board's own sample percentages question uses this trap. It asks for a percentage of a percentage. According to College Board, two of the wrong choices may come from adding or subtracting the two numbers instead of multiplying them.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Working backward",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "When you know the amount after a change and need the amount before it, divide by the multiplier.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "p",
            text: "6. After a 15% discount, a pair of shoes costs $68. What was the original price? Answer: $80. If the original price is x, then 0.85x = 68 and x = 68 ÷ 0.85 = 80. Watch for: adding 15% to 68, which gives $78.20. The discount was 15% of the original price, not 15% of $68.",
            sources: [CB_ASSESSMENT_FRAMEWORK],
          },
        ],
      },
      {
        heading: "Check your answer",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Run it forward. In problem 6, 15% of $80 is $12, and $80 − $12 = $68.",
              "If you aren't given a starting amount, try 100. In problem 4, $100 goes to $120, then to $96.",
              "Use the calculator for the arithmetic. One is built into Bluebook, and you can use it throughout the Math section.",
              "If you're typing in the answer, leave out the % sign. Bluebook's directions say not to enter symbols such as %, $ or a comma.",
            ],
            sources: [
              CB_ASSESSMENT_FRAMEWORK,
              CB_CALCULATOR,
              CB_BLUEBOOK_TEST_DIRECTIONS,
            ],
          },
          {
            type: "p",
            text: "For more, choose Math, then Problem-Solving and Data Analysis, then Percentages in College Board's Student Question Bank. You can filter by difficulty too.",
            sources: [CB_QUESTION_BANK, CB_ASSESSMENT_FRAMEWORK],
          },
          {
            type: "links",
            items: [
              {
                label:
                  "SAT Problem-Solving and Data Analysis practice questions",
                href: "/sat-practice-questions/math/problem-solving-and-data-analysis",
              },
              {
                label: "The hardest SAT Math problems",
                href: "/blog/hardest-sat-math-problems",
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
        question:
          "Is the percentage change formula on the SAT reference sheet?",
        answer:
          "No. The reference sheet in Bluebook covers geometry: areas, volumes, right triangles and the angle measures of circles and triangles. You need to know percentage change yourself.",
        sources: [CB_BLUEBOOK_TEST_DIRECTIONS],
      },
      {
        question: "How many percentage questions are on the SAT?",
        answer:
          "College Board's test specifications don't give a count for percentages alone. Percentages is one of seven skills that share the 5 to 7 Problem-Solving and Data Analysis questions.",
        sources: [CB_ASSESSMENT_FRAMEWORK],
      },
    ],
  },
};

export default post;
