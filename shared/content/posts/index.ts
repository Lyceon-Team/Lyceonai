/**
 * Every pipeline blog post, one import per post.
 *
 * @spec [docs/Spec/Lyceon_Doc_10B.md §8.3 (not prerendered, not in the sitemap or index, 404 before
 *       its date)] | @implemented [2026-10-11]
 *
 * plain English: add a post by adding `shared/content/posts/<slug>.ts` and one import line here.
 * At BUILD time, the content-schedule Vite plugin replaces the module of every post that is not
 * yet public (unapproved, or `publishAt` still ahead) with `export default null`, so its text never
 * reaches the browser or the prerender bundle; that is why the list is typed `| null` and filtered
 * where it is read (shared/content/blog.ts). Anywhere else (tests, the server, scripts) the full
 * list is present and visibility is decided by shared/content/schedule.ts.
 */
import type { ScheduledPostSpec } from "./types";
import howLongIsTheSat from "./how-long-is-the-sat";
import howToRegisterForTheSat from "./how-to-register-for-the-sat";
import lastMinuteSatPrep from "./last-minute-sat-prep";
import satDeviceRequirements from "./sat-device-requirements";
import satFeeWaiver from "./sat-fee-waiver";
import satGrammarQuestions from "./sat-grammar-questions";
import satMathFormulas from "./sat-math-formulas";
import twoWeekSatStudyPlan from "./two-week-sat-study-plan";
import whatToBringToTheSat from "./what-to-bring-to-the-sat";
import whenDoSatScoresComeOut from "./when-do-sat-scores-come-out";
import shouldYouRetakeTheSat from "./should-you-retake-the-sat";
import bluebookSatPracticeTests from "./bluebook-sat-practice-tests";
import satRegistrationDeadlines from "./sat-registration-deadlines";
import satScoreReportExplained from "./sat-score-report-explained";
import satSuperscore from "./sat-superscore";
import sendSatScoresToColleges from "./send-sat-scores-to-colleges";
import satTestStrategies from "./sat-test-strategies";
import desmosOnTheSat from "./desmos-on-the-sat";
import collegeBoardSecurityIncident from "./college-board-security-incident";
import cancelSatScores from "./cancel-sat-scores";
import satVsAct from "./sat-vs-act";
import whenToTakeTheSat from "./when-to-take-the-sat";
import satAccommodations from "./sat-accommodations";
import satVocabularyPractice from "./sat-vocabulary-practice";
import middle50SatScores from "./middle-50-sat-scores";
import satRhetoricalSynthesisQuestions from "./sat-rhetorical-synthesis-questions";
import hardestSatMathProblems from "./hardest-sat-math-problems";
import doCollegesRequireTheSat from "./do-colleges-require-the-sat";
import satSchoolDay from "./sat-school-day";
import satInferenceQuestions from "./sat-inference-questions";
import satCommandOfEvidenceQuestions from "./sat-command-of-evidence-questions";
import helpYourTeenPrepareForTheSat from "./help-your-teen-prepare-for-the-sat";
import satPercentageProblems from "./sat-percentage-problems";

export const SCHEDULED_POST_SPECS: ReadonlyArray<ScheduledPostSpec | null> = [
  // 2026-W43
  howToRegisterForTheSat,
  satFeeWaiver,
  twoWeekSatStudyPlan,
  // 2026-W44
  satGrammarQuestions,
  satMathFormulas,
  satDeviceRequirements,
  // 2026-W45
  whatToBringToTheSat,
  lastMinuteSatPrep,
  howLongIsTheSat,
  // 2026-W46
  whenDoSatScoresComeOut,
  shouldYouRetakeTheSat,
  bluebookSatPracticeTests,
  // 2026-W47
  satRegistrationDeadlines,
  satScoreReportExplained,
  satSuperscore,
  // 2026-W48
  sendSatScoresToColleges,
  satTestStrategies,
  desmosOnTheSat,
  // News, out of cycle (2026-11-30)
  collegeBoardSecurityIncident,
  // 2026-W50
  cancelSatScores,
  satVsAct,
  whenToTakeTheSat,
  // 2026-W51
  satAccommodations,
  satVocabularyPractice,
  middle50SatScores,
  // 2026-W52
  satRhetoricalSynthesisQuestions,
  hardestSatMathProblems,
  doCollegesRequireTheSat,
  // 2026-W53
  satSchoolDay,
  satInferenceQuestions,
  // 2027-W01
  satCommandOfEvidenceQuestions,
  helpYourTeenPrepareForTheSat,
  satPercentageProblems,
];
