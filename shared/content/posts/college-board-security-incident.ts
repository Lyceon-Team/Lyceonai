/**
 * Blog post: the College Board data breach (news, published out of cycle on 2026-11-30 by
 * Karl's ruling; filed under the stamped 2026-W48 batch so it is approved at build).
 *
 * plain English: a facts-only news post on the College Board security incident reported
 * Nov 26-30, 2026: what happened, what was and wasn't accessed, what's shut down, what it means
 * for the Dec 5 SAT and CSS Profile deadlines, and what students and parents should do. Every
 * fact is attributed to College Board's own update page or to named news reporting; anything
 * College Board hasn't confirmed is labeled as reported. No Lyceon claim beyond the closing CTA.
 */
import type { Source } from "../../seo/sources";
import type { ScheduledPostSpec } from "./types";

const CB_SECURITY_UPDATE: Source = {
  label: "College Board: Security Incident Updates",
  url: "https://newsroom.collegeboard.org/securityupdate",
};
const AP_REPORT: Source = {
  label: "Associated Press: Nonprofit that runs SAT says some student accounts were hacked",
  url: "https://www.pbs.org/newshour/amp/education/nonprofit-that-runs-sat-says-some-student-accounts-were-hacked",
};
const KCRA_AP_REPORT: Source = {
  label: "KCRA (Associated Press): Nonprofit that runs the SAT says some of its student accounts were hacked",
  url: "https://www.kcra.com/article/college-board-sat-student-accounts-hacked/74569546",
};
const ABC_REPORT: Source = {
  label: "ABC News: College Board investigating possible cyberattack that exposed user data",
  url: "https://abcnews.com/US/college-board-investigating-ai-cyberattack-exposed-user-data/story?id=138522837",
};
const BLEEPING_REPORT: Source = {
  label: "BleepingComputer: College Board confirms data breach after unauthorized password changes",
  url: "https://www.bleepingcomputer.com/news/security/college-board-confirms-data-breach-after-unauthorized-password-changes/",
};
const REUTERS_REPORT: Source = {
  label: "LiveNOW from FOX (with Reuters): College Board cyberattack exposes user data",
  url: "https://www.yahoo.com/news/us/articles/college-board-cyberattack-exposes-user-031110506.html",
};
const FBI_ARTEX_REPORT: Source = {
  label: "BleepingComputer: FBI warns ARTEX hacking tool is powering global cyberattacks",
  url: "https://www.bleepingcomputer.com/news/security/fbi-warns-artex-ai-hacking-tool-is-powering-global-cyberattacks/",
};
const COLLEGE_INVESTOR_CSS: Source = {
  label: "The College Investor: College Board takes CSS Profile offline after hack",
  url: "https://thecollegeinvestor.com/93156/css-profile-down-college-board-hack/",
};

const post: ScheduledPostSpec = {
  slug: "college-board-security-incident",
  category: "News",
  tags: ["college-board", "sat-news", "css-profile"],
  batch: "2026-W48",
  publishAt: "2026-11-30T07:00",
  targetKeyword: "college board data breach",
  page: {
    title: "College Board Data Breach, Explained | Lyceon",
    description:
      "What the College Board data breach exposed, why CSS Profile is down, what it means for the December 5 SAT, and what students and parents should do now.",
    h1: "The College Board Data Breach, Explained for Students and Parents",
    intro: [
      {
        type: "p",
        text: "College Board, the nonprofit that runs the SAT, AP exams and the CSS Profile financial aid application, says attackers got into some of its systems over Thanksgiving week. It first posted about the incident on November 27 and updated its statement on November 29. College Board says its investigation is still ongoing, so some details here may change. This page covers what College Board and news reports have said through November 30, 2026, and marks anything College Board hasn't confirmed itself.",
        sources: [CB_SECURITY_UPDATE, AP_REPORT],
      },
    ],
    sections: [
      {
        heading: "What happened",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "On Thanksgiving Day, November 26, students started getting emails from College Board saying their account passwords had been changed, changes they hadn't made. Several students posted about it online, and BleepingComputer reported that some of the emails listed the same location in North Bergen, New Jersey. Customer support was closed for the holiday, so many families couldn't get help that day.",
            sources: [BLEEPING_REPORT, AP_REPORT],
          },
          {
            type: "p",
            text: "On November 27, College Board posted a security incident page confirming unauthorized activity affecting some user accounts and products. It says the activity involved two systems: the one used to create new College Board accounts and the one used to submit CSS Profile financial aid applications. BleepingComputer reported that College Board traced the entry point to a weakness in the sign-up page for professional accounts, the kind used by teachers and test proctors.",
            sources: [CB_SECURITY_UPDATE, BLEEPING_REPORT],
          },
          {
            type: "p",
            text: "College Board has notified federal law enforcement. The FBI declined to comment to the Associated Press. College Board told BleepingComputer the attackers haven't contacted it, and no group has publicly claimed the attack.",
            sources: [CB_SECURITY_UPDATE, AP_REPORT, BLEEPING_REPORT],
          },
        ],
      },
      {
        heading: "The tools behind the attack",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board's early assessment is that the attackers used advanced hacking tools, the same kind recently used against other large institutions. A College Board spokesperson told ABC News and the Associated Press that the attack had the markings of ARTEX or a similar attack framework.",
            sources: [CB_SECURITY_UPDATE, ABC_REPORT, KCRA_AP_REPORT],
          },
          {
            type: "p",
            text: "ARTEX is an open-source penetration testing tool, built for security teams to probe their own systems. In mid-November, the FBI warned that criminals had been misusing it since at least August 2026 to find weak spots, break in and steal data, sometimes reaching privileged access in under three hours.",
            sources: [FBI_ARTEX_REPORT, REUTERS_REPORT],
          },
        ],
      },
      {
        heading: "What information was exposed",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board says the attackers were able to view basic account information for a subset of users, and in some cases start password resets. A spokesperson told Reuters this appeared to be names and email addresses. College Board hasn't said how many accounts were affected, only that it's a small share of its millions of accounts. It serves about 7 million students a year.",
            sources: [CB_SECURITY_UPDATE, REUTERS_REPORT, AP_REPORT],
          },
          {
            type: "p",
            text: "College Board says it has no evidence of improper access to its repository of test scores and test content. That means there's no sign so far that SAT or AP scores were changed or that test questions were taken.",
            sources: [CB_SECURITY_UPDATE],
          },
          {
            type: "p",
            text: "One open question is financial aid documents. News outlets including BleepingComputer and The College Investor reported that an outside vendor that stores submitted financial aid files, such as tax returns uploaded through IDOC, was breached around the same time and that the two incidents are believed to be linked. College Board's own update page doesn't mention this, and the scope is still under investigation. If your family uploaded tax documents, watch for a direct notice.",
            sources: [BLEEPING_REPORT, COLLEGE_INVESTOR_CSS, CB_SECURITY_UPDATE],
          },
        ],
      },
      {
        heading: "What College Board has shut down",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "New account creation is temporarily turned off.",
              "CSS Profile is temporarily unavailable, with no restore date announced.",
              "Existing accounts still work, with some features limited.",
              "Accounts that showed unauthorized activity have been disabled, and those users have been emailed.",
              "Active sessions were signed out, and users must reset their password before signing back in.",
              "Signing in now also needs a one-time code sent by email or text message.",
            ],
            sources: [CB_SECURITY_UPDATE, AP_REPORT],
          },
        ],
      },
      {
        heading: "What this means for the December 5 SAT",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "College Board hasn't announced any change to the December 5 SAT. A spokesperson told the Associated Press the company is working to make sure that test runs smoothly and knew of no problems with the November 7 test. BleepingComputer reported that College Board planned to notify the professionals who run test centers, and that proctors and other professional users would also get password resets.",
            sources: [AP_REPORT, BLEEPING_REPORT],
          },
          {
            type: "p",
            text: "If you're registered for December 5, sign in to your College Board account before test day. Because every account now needs a password reset and a one-time code, it's better to sort that out early than on the morning of the test. Once you're in, check your registration details and your admission ticket.",
            sources: [CB_SECURITY_UPDATE],
          },
          {
            type: "links",
            items: [
              { label: "What to bring to the SAT", href: "/blog/what-to-bring-to-the-sat" },
              { label: "Last-minute SAT prep", href: "/blog/last-minute-sat-prep" },
              { label: "Free SAT practice questions", href: "/sat-practice-questions" },
            ],
          },
        ],
      },
      {
        heading: "CSS Profile deadlines",
        level: 2,
        blocks: [
          {
            type: "p",
            text: "The outage hit right before many early financial aid deadlines. The College Investor found CSS Profile deadlines of December 1 or 2 at schools including Northwestern, Northeastern, UNC Chapel Hill, the University of Virginia, Wake Forest, Emory and the University of Rochester, and none of the eight schools it checked had posted an extension as of November 29.",
            sources: [COLLEGE_INVESTOR_CSS],
          },
          {
            type: "p",
            text: "College Board says it's contacting colleges that use CSS Profile, including those with deadlines coming up. It's asking them to give applicants flexibility. It hasn't announced a blanket extension, and each college sets its own deadline.",
            sources: [CB_SECURITY_UPDATE, AP_REPORT],
          },
          {
            type: "ul",
            items: [
              "Email each college's financial aid office, say CSS Profile is unavailable, and ask how they'd like you to proceed. Keep their reply.",
              "Keep filing the FAFSA on time. It's a separate form run by the Department of Education and isn't affected by this outage.",
              "Gather your tax returns, W-2s and account statements now so you can finish CSS Profile quickly once it's back.",
            ],
            sources: [COLLEGE_INVESTOR_CSS],
          },
        ],
      },
      {
        heading: "What students and parents should do now",
        level: 2,
        blocks: [
          {
            type: "ul",
            items: [
              "Watch for an email from College Board, which is contacting affected users directly about any action they need to take.",
              "Reset your password only through the Forgot Password link on CollegeBoard.org. Type the address yourself instead of clicking links in emails.",
              "College Board says it will never ask for your old password or your Social Security number when you reset. Treat any message that does as a scam.",
              "If your account was disabled, use College Board's Contact Us page. Choose Login Assistance and enter Disabled Account Assistance.",
              "If you used your College Board password anywhere else, change it there too.",
            ],
            sources: [CB_SECURITY_UPDATE, COLLEGE_INVESTOR_CSS],
          },
        ],
      },
    ],
    faq: [
      {
        question: "Was the College Board hacked?",
        answer:
          "Yes. College Board confirmed on November 27, 2026, that attackers got into the systems it uses to create new accounts and to submit CSS Profile financial aid applications. Its investigation is ongoing.",
        sources: [CB_SECURITY_UPDATE, AP_REPORT],
      },
      {
        question: "Were SAT scores stolen or changed?",
        answer:
          "College Board says it has no evidence of improper access to its repository of test scores and test content.",
        sources: [CB_SECURITY_UPDATE],
      },
      {
        question: "Is the December 5, 2026 SAT canceled?",
        answer:
          "No. College Board hasn't announced any change, and a spokesperson told the Associated Press it's working to make sure the test runs smoothly. Sign in to your account before test day, since every account now needs a password reset.",
        sources: [AP_REPORT, CB_SECURITY_UPDATE],
      },
      {
        question: "Why is CSS Profile down?",
        answer:
          "College Board took CSS Profile offline because the attack involved the system used to submit it. It hasn't given a date for bringing it back and is asking colleges to give applicants flexibility on deadlines.",
        sources: [CB_SECURITY_UPDATE],
      },
      {
        question: "How do I know if my College Board account was affected?",
        answer:
          "College Board says it will email affected users directly about any action they need to take. Accounts with unauthorized activity have been disabled.",
        sources: [CB_SECURITY_UPDATE],
      },
    ],
  },
};

export default post;
