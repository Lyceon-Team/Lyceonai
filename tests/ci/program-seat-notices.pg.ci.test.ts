/**
 * Seat-ending notices, through the real daily job on real PostgreSQL.
 *
 * @spec [docs/plans/Program_View_Plan.md P2-6 and P2-7; contracts/notifications.contract.md §2, §5,
 *        C6.7, C15; Karl, 2026-12-30] | @implemented [2026-12-30]
 *
 * plain English: the whole migration pipeline, the real billing-lapse job, the real dispatcher,
 * email gate, templates and Resend client. Only the database transport and the network are
 * substituted; any Stripe call or billing email is a fault. The job runs at noon in Chicago.
 */
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { execFileSync } from "node:child_process";
import type { Client } from "pg";
import { makePgSupabase, PG_AVAILABLE } from "../helpers/pg-supabase";
import {
  CODE,
  emailOf,
  linkParent,
  messages,
  PARENT,
  PARENT_TWO,
  PROGRAM,
  PROGRAM_NAME,
  resetPrograms,
  setupProgramDb,
  STUDENT,
  STUDENT_TWO,
} from "./program.pg-harness";

const DB_NAME = "program_seat_notices_ci";
let pg: Client;
vi.mock("../../apps/api/src/lib/supabase-server", () => ({
  get supabaseServer() {
    return makePgSupabase(pg);
  },
}));

type Mail = {
  to: string;
  from: string;
  subject: string;
  text: string;
  key: string;
};
const resend = { down: false, sent: [] as Mail[] };

const NOON = new Date();
NOON.setUTCHours(18, 0, 0, 0);
const DAY_MS = 86_400_000;
const inDays = (days: number): Date => new Date(NOON.getTime() + days * DAY_MS);
const chicagoDay = (at: Date): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(at);
const longDate = (day: string): string =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));

async function runJob(now = NOON, siteUrl = "https://lyceon.test") {
  const { runBillingLapseJob } =
    await import("../../server/lib/stripe/billing-lapse");
  const unexpected = (): never => {
    throw new Error("no subscription is due in this test");
  };
  return runBillingLapseJob({
    stripe: {
      retrieveSubscription: unexpected,
      previewNextInvoice: unexpected,
      earliestUnpaidInvoiceFinalizedAt: unexpected,
      cancelSubscription: unexpected,
    },
    send: unexpected,
    now: () => now,
    siteUrl,
  });
}

async function claim(student = STUDENT): Promise<string> {
  const r = await pg.query(
    `SELECT public.claim_program_seat($1, $2, 'v', NULL) AS r`,
    [CODE, student],
  );
  expect(r.rows[0].r.outcome).toBe("claimed");
  return r.rows[0].r.seat_id;
}
const endsAt = (at: Date): Promise<unknown> =>
  pg.query(`UPDATE public.programs SET ends_at = $2 WHERE id = $1`, [
    PROGRAM,
    at,
  ]);
const endSeat = (student = STUDENT): Promise<unknown> =>
  pg.query(
    `UPDATE public.program_members SET status = 'ended', ended_at = now()
      WHERE profile_id = $1`,
    [student],
  );
const giveOwnPlan = (): Promise<unknown> =>
  pg.query(
    `INSERT INTO public.entitlements (profile_id, tier, status) VALUES ($1, 'premium', 'active')`,
    [STUDENT],
  );

/** Every seat-ending message, as "stage recipient channel status". */
async function notices(): Promise<string[]> {
  const who: Record<string, string> = {
    [STUDENT]: "student",
    [STUDENT_TWO]: "student two",
    [PARENT]: "parent",
    [PARENT_TWO]: "parent two",
  };
  return (await messages(pg))
    .filter((m) => m.event_type.startsWith("program_seat_"))
    .map(
      (m) =>
        `${String(m.payload.stage)} ${who[m.recipient]} ${m.channel} ${m.status}`,
    )
    .sort();
}
const allFour = (stage: string): string[] => [
  `${stage} parent email sent`,
  `${stage} parent in_app delivered`,
  `${stage} student email sent`,
  `${stage} student in_app delivered`,
];

describe.skipIf(!PG_AVAILABLE)("seat-ending notices → real PG", () => {
  beforeAll(async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.NOTIFICATION_FROM_EMAIL = "notifications@send.lyceon.test";
    process.env.NOTIFICATION_TRACKED_FROM_EMAIL = "notifications@lyceon.test";
    process.env.PUBLIC_SITE_URL = "https://lyceon.test";
    pg = await setupProgramDb(DB_NAME);
    // Quiet since before launch: the email gate pauses this parent.
    await pg.query(
      `UPDATE public.profiles SET created_at = '2026-09-01' WHERE id = $1`,
      [PARENT_TWO],
    );
  }, 240_000);
  afterAll(async () => {
    await pg?.end();
  });
  beforeEach(async () => {
    await resetPrograms(pg);
    resend.down = false;
    resend.sent = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        expect(String(url)).toBe("https://api.resend.com/emails");
        if (resend.down) return new Response("{}", { status: 503 });
        const body = JSON.parse(String(init.body)) as Mail;
        const key = new Headers(init.headers).get("Idempotency-Key") ?? "";
        resend.sent.push({ ...body, to: String(body.to), key });
        return new Response(JSON.stringify({ id: `re_${key}` }), {
          status: 200,
        });
      }),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("P2-6", () => {
    // The joined notice is P2-4's; here it would only be noise.
    async function seat(parents = [PARENT]): Promise<string> {
      const id = await claim();
      for (const parent of parents) await linkParent(pg, parent, STUDENT);
      return id;
    }

    it("14, 7 and 2 days out, then ended: each once to the student and the parent, whatever reruns", async () => {
      await seat();
      await endsAt(inDays(15));
      await runJob();
      expect(await notices()).toEqual([]);

      const seen: string[] = [];
      for (const [daysLeft, stage] of [
        [14, "14"],
        [9, "14"],
        [7, "7"],
        [3, "7"],
        [2, "2"],
        [1, "2"],
      ] as const) {
        await endsAt(inDays(daysLeft));
        for (let n = 0; n < 2; n++) {
          expect(await runJob()).toMatchObject({ ok: true, errors: 0 });
        }
        if (!seen.includes(stage)) seen.push(stage);
        expect(await notices()).toEqual(seen.flatMap(allFour).sort());
      }
      await endsAt(inDays(0));
      expect(await runJob()).toMatchObject({ ok: true, programSeatsEnded: 1 });
      expect(await runJob()).toMatchObject({ ok: true, programSeatsEnded: 0 });
      expect(await notices()).toEqual(
        [...seen, "ended"].flatMap(allFour).sort(),
      );
      expect(resend.sent).toHaveLength(8);
      expect(new Set(resend.sent.map((m) => m.key)).size).toBe(8);
    });

    it("a missed day is caught by the next run", async () => {
      await seat();
      await endsAt(inDays(11));
      await runJob();
      expect(await notices()).toEqual(allFour("14"));
    });

    it("says the program, the last day in Chicago, and what stays; never a price or a payment link", async () => {
      await seat();
      const last = new Date(`${chicagoDay(inDays(7))}T00:00:00Z`);
      // Midnight in Chicago ending that day (05:00 or 06:00 UTC the next morning).
      const r = await pg.query(
        `SELECT (($1::date + 1)::timestamp AT TIME ZONE 'America/Chicago') AS at`,
        [last.toISOString().slice(0, 10)],
      );
      await endsAt(r.rows[0].at);
      await runJob();
      const day = longDate(last.toISOString().slice(0, 10));
      const [toParent, toStudent] = [PARENT, STUDENT].map((id) =>
        resend.sent.find((m) => m.to === emailOf(id))!,
      );
      expect(toStudent!.subject).toBe(
        `Your place in ${PROGRAM_NAME} ends soon`,
      );
      expect(toStudent!.text).toContain(`Your last day is ${day}.`);
      expect(toStudent!.text).toContain("Your account and your work stay.");
      expect(toStudent!.text).toContain("ask your program");
      expect(toParent!.subject).toBe(
        `Ana Lopez's place in ${PROGRAM_NAME} ends soon`,
      );
      expect(toParent!.text).toContain(`Their last day is ${day}.`);
      expect(toParent!.text).toContain("Their account and their work stay.");
      for (const mail of resend.sent) {
        expect(mail.text).not.toMatch(/\$|price|pay|upgrade|billing|subscri/i);
      }
      // Governed mail goes out from the tracked sender, always mail from the other.
      expect(toStudent!.from).toContain("notifications@send.lyceon.test");
      expect(toParent!.from).toContain("notifications@lyceon.test");
    });

    it("is sent even when the job can do nothing else", async () => {
      await seat();
      await endsAt(inDays(7));
      expect(await runJob(NOON, "")).toMatchObject({ ok: false, errors: 1 });
      expect(await notices()).toEqual(allFour("7"));
    });

    it("a failed send stays queued and the next run sends it, once", async () => {
      await seat();
      await endsAt(inDays(7));
      resend.down = true;
      expect(await runJob()).toMatchObject({
        programSeatNotices: { sent: 0, failed: 2 },
      });
      expect(await notices()).toEqual(
        allFour("7").map((n) => n.replace("email sent", "email queued")),
      );
      resend.down = false;
      await runJob();
      await runJob();
      expect(await notices()).toEqual(allFour("7"));
      expect(resend.sent).toHaveLength(2);
    });

    it("skips the warnings while the student's own plan runs, and says at the end that it continues", async () => {
      await seat();
      await giveOwnPlan();
      await endsAt(inDays(7));
      await runJob();
      expect(await notices()).toEqual([]);
      await endsAt(inDays(0));
      await runJob();
      expect(await notices()).toEqual(allFour("ended"));
      const byTo = (id: string) =>
        resend.sent.find((m) => m.to === emailOf(id));
      expect(byTo(STUDENT)!.text).toContain("Your own plan continues.");
      expect(byTo(PARENT)!.text).toContain("Their own plan continues.");
    });

    it("a seat ended by hand is told in the same transaction, dated that day", async () => {
      await seat();
      await pg.query("BEGIN");
      await endSeat();
      expect(await notices()).toHaveLength(4);
      await pg.query("ROLLBACK");
      expect(await notices()).toEqual([]);
      await endSeat();
      const ended = (await messages(pg, "program_seat_student"))[0]!;
      expect(ended.payload).toEqual({
        stage: "ended",
        student_display_name: "Ana Lopez",
        program_name: PROGRAM_NAME,
        last_day: chicagoDay(new Date()),
        own_plan_continues: false,
      });
      await endSeat();
      expect(await notices()).toHaveLength(4);
    });

    it("a warning still waiting when the seat ends is never sent (G-12)", async () => {
      await seat();
      await endsAt(inDays(7));
      resend.down = true;
      await runJob();
      resend.down = false;
      await endSeat();
      await runJob(new Date(NOON.getTime() + DAY_MS));
      expect(resend.sent.map((m) => m.subject).sort()).toEqual([
        `Ana Lopez's place in ${PROGRAM_NAME} has ended`,
        `Your place in ${PROGRAM_NAME} has ended`,
      ]);
      expect(await notices()).toEqual(
        [
          ...allFour("7").map((n) => n.replace("email sent", "email failed")),
          ...allFour("ended"),
        ].sort(),
      );
    });

    it("an unlinked parent hears nothing, an inactive one gets no email, and another student's seat is untouched", async () => {
      await seat([PARENT_TWO]);
      await linkParent(pg, PARENT, STUDENT, "revoked");
      await endsAt(inDays(7));
      await runJob();
      expect(await notices()).toEqual([
        "7 parent two email failed",
        "7 parent two in_app delivered",
        "7 student email sent",
        "7 student in_app delivered",
      ]);
      await claim(STUDENT_TWO);
      await endSeat();
      expect(
        (await notices()).filter((n) => n.includes("student two")),
      ).toEqual([]);
    });

    it("counts a failure and still runs the rest of the job", async () => {
      await seat();
      await endsAt(inDays(7));
      await pg.query(
        `ALTER FUNCTION public.emit_program_notices(uuid, text, uuid) RENAME TO away`,
      );
      try {
        expect(await runJob()).toMatchObject({ ok: false, errors: 1 });
      } finally {
        await pg.query(
          `ALTER FUNCTION public.away(uuid, text, uuid) RENAME TO emit_program_notices`,
        );
      }
      expect(await runJob()).toMatchObject({ ok: true, errors: 0 });
      expect(await notices()).toEqual(allFour("7"));
    });

    it("a queue that cannot be read is a failed run, and the next run sends", async () => {
      await seat();
      await endsAt(inDays(7));
      const args = "(timestamptz, integer, integer, uuid, text)";
      await pg.query(
        `ALTER FUNCTION public.notification_dispatch_queue${args} RENAME TO away`,
      );
      try {
        expect(await runJob()).toMatchObject({ ok: false, errors: 1 });
      } finally {
        await pg.query(
          `ALTER FUNCTION public.away${args} RENAME TO notification_dispatch_queue`,
        );
      }
      expect(await runJob()).toMatchObject({ ok: true, errors: 0 });
      expect(await notices()).toEqual(allFour("7"));
    });
  });

  describe("P2-7: programs.parent_emails_enabled", () => {
    it("is on unless the owner turns it off", async () => {
      const r = await pg.query(
        `SELECT parent_emails_enabled AS on FROM public.programs WHERE id = $1`,
        [PROGRAM],
      );
      expect(r.rows).toEqual([{ on: true }]);
    });

    it("off: the parent is told in the app only, the student still gets both, and joining still emails", async () => {
      await pg.query(
        `UPDATE public.programs SET parent_emails_enabled = false WHERE id = $1`,
        [PROGRAM],
      );
      await linkParent(pg, PARENT, STUDENT);
      await claim();
      expect(
        (await messages(pg, "program_joined")).map((m) => m.channel).sort(),
      ).toEqual(["email", "in_app"]);
      const withoutParentEmail = (stage: string): string[] =>
        allFour(stage).filter((n) => !n.includes("parent email"));
      await endsAt(inDays(7));
      await runJob();
      expect(await notices()).toEqual(withoutParentEmail("7"));
      await endsAt(inDays(0));
      await runJob();
      expect(await notices()).toEqual(
        [...withoutParentEmail("7"), ...withoutParentEmail("ended")].sort(),
      );
    });

    it("the owner file sets it, defaults it to on, and shows it", () => {
      const create = (code: string, extra: string[]): string =>
        execFileSync(
          "psql",
          [
            ...["name=Owner made", `code=${code}`, "seat_limit=5"],
            ...[
              "starts_at=2027-01-04",
              "ends_at=2027-06-05 23:59 America/Chicago",
            ],
            ...[
              "lisa_enabled=true",
              `staff_emails=${emailOf(PARENT)}`,
              ...extra,
            ],
          ]
            .flatMap((v) => ["-v", v])
            .concat(["-f", "scripts/ops/program-create.sql"]),
          {
            encoding: "utf8",
            env: { ...process.env, PGDATABASE: DB_NAME },
          },
        );
      const shown = (out: string): string | undefined => {
        const rows = out.split("\n").filter((l) => l.includes("|"));
        const cells = (l: string): string[] =>
          l.split("|").map((c) => c.trim());
        const at = cells(rows[0] ?? "").indexOf("parent_emails_enabled");
        return cells(rows[1] ?? "")[at];
      };
      expect(shown(create("QQQ222", []))).toBe("t");
      expect(shown(create("QQQ333", ["parent_emails_enabled=false"]))).toBe(
        "f",
      );
    });
  });
});
