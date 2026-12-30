/**
 * The one program scenario on real Postgres, shared by the joining suite and the seat-notice
 * suite (CLAUDE.md, "one scenario, shared").
 *
 * @spec [SCL-292; docs/plans/Program_View_Plan.md Step 2] | @implemented [2026-12-30]
 *
 * plain English: the whole migration pipeline, a few people, and two programs. The suites put
 * people in and take them out through the real functions and routes.
 */
import type { Client } from "pg";
import express, { type Router } from "express";
import { vi } from "vitest";
import type { EmailSendInput } from "../../server/lib/notifications/transport";
import type { SupabaseUser } from "../../server/middleware/supabase-auth";
import { bootstrapPgDatabase } from "../helpers/pg-supabase";

const id = (n: number): string =>
  `9c${String(n).padStart(6, "0")}-1111-4111-8111-111111111111`;
export const STUDENT = id(1);
export const STUDENT_TWO = id(2);
export const STUDENT_THREE = id(3);
export const TWELVE = id(4);
export const NO_BIRTH_DATE = id(5);
export const PARENT = id(6);
export const PARENT_TWO = id(7);
export const STAFF = id(8);
export const OTHER_STAFF = id(9);
export const PROGRAM = id(20);
export const OTHER_PROGRAM = id(21);
export const CODE = "ABC234";
export const OTHER_CODE = "XYZ789";
export const PROGRAM_NAME = "Test program";

/** Every person: role, age in years (null: no birth date), display name. */
const PEOPLE = [
  [STUDENT, "student", 16, "Ana Lopez"],
  [STUDENT_TWO, "student", 13, "Ben Ito"],
  [STUDENT_THREE, "student", 17, "Cam Reyes"],
  [TWELVE, "student", 12, "Dee Young"],
  [NO_BIRTH_DATE, "student", null, "Eli Blank"],
  [PARENT, "guardian", 45, "Pat Lopez"],
  [PARENT_TWO, "guardian", 47, "Quinn Lopez"],
  [STAFF, "guardian", 40, "Sam Staff"],
  [OTHER_STAFF, "guardian", 41, "Toni Staff"],
] as const;

export const emailOf = (profile: string): string => `${profile}@example.test`;

export async function setupProgramDb(dbName: string): Promise<Client> {
  const pg = await bootstrapPgDatabase(dbName);
  for (const [profile, role, age, name] of PEOPLE) {
    await pg.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2)`, [
      profile,
      emailOf(profile),
    ]);
    await pg.query(
      `INSERT INTO public.profiles
         (id, email, role, display_name, date_of_birth, profile_completed_at)
       VALUES ($1, $2, $3, $4, (current_date - make_interval(years => $5::int))::date, now())`,
      [profile, emailOf(profile), role, name, age],
    );
  }
  return pg;
}

/** Empty every table a case writes, then the two programs, started and ending in 60 days. */
export async function resetPrograms(pg: Client): Promise<void> {
  await pg.query(`DELETE FROM public.program_members`);
  await pg.query(`DELETE FROM public.programs`);
  await pg.query(`DELETE FROM public.entitlements`);
  await pg.query(`DELETE FROM public.guardian_links`);
  await pg.query(`DELETE FROM public.notification_events`);
  // audit_logs is append-only by trigger; each case counts only the rows it wrote.
  await pg.query(`ALTER TABLE public.audit_logs DISABLE TRIGGER USER`);
  await pg.query(`DELETE FROM public.audit_logs`);
  await pg.query(`ALTER TABLE public.audit_logs ENABLE TRIGGER USER`);
  for (const [program, code, name] of [
    [PROGRAM, CODE, PROGRAM_NAME],
    [OTHER_PROGRAM, OTHER_CODE, "Other program"],
  ] as const) {
    await pg.query(
      `INSERT INTO public.programs (id, name, code, seat_limit, starts_at, ends_at)
       VALUES ($1, $2, $3, 30, now() - interval '1 day', now() + interval '60 days')`,
      [program, name, code],
    );
  }
}

export async function linkParent(
  pg: Client,
  guardian: string,
  student: string,
  status: "active" | "revoked" = "active",
): Promise<void> {
  await pg.query(
    `INSERT INTO public.guardian_links (guardian_profile_id, student_profile_id, status,
       initiated_by, initiated_at, accepted_at, accepted_by_profile_id, revoked_at,
       revoked_by_profile_id)
     VALUES ($1, $2, $3, 'student', now(), now(), $2,
             CASE WHEN $3 = 'revoked' THEN now() END, CASE WHEN $3 = 'revoked' THEN $2::uuid END)`,
    [guardian, student, status],
  );
}

export async function addStaff(
  pg: Client,
  program: string,
  profile: string,
): Promise<void> {
  await pg.query(
    `INSERT INTO public.program_members (program_id, profile_id, member_type)
     VALUES ($1, $2, 'staff')`,
    [program, profile],
  );
}

/** An app with one real router on it, and `caller` signed in (null: nobody). */
export function appFor(
  caller: string | null,
  mount: string,
  router: Router,
): express.Express {
  const person = PEOPLE.find(([profile]) => profile === caller);
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    if (person) {
      const [profile, role, age, name] = person;
      const user: SupabaseUser = {
        id: profile,
        actor_id: profile,
        email: emailOf(profile),
        display_name: name,
        role,
        isAdmin: false,
        isGuardian: role === "guardian",
        is_under_13: age !== null && age < 13,
        profile_completed_at: "2026-11-01T00:00:00Z",
      };
      Object.assign(req, { user });
    }
    Object.assign(req, { requestId: "req-program" });
    next();
  });
  app.use(mount, router);
  return app;
}

export type Message = {
  event_type: string;
  recipient: string;
  channel: string;
  status: string;
  payload: Record<string, unknown>;
};

/** Every notification message written, in a stable order. */
export async function messages(
  pg: Client,
  eventType?: string,
): Promise<Message[]> {
  const r = await pg.query<Message>(
    `SELECT e.event_type, m.recipient_profile_id AS recipient, m.channel, m.status, e.payload
       FROM public.notification_messages m JOIN public.notification_events e USING (event_id)
      WHERE $1::text IS NULL OR e.event_type = $1
      ORDER BY e.event_type, m.recipient_profile_id, m.channel DESC`,
    [eventType ?? null],
  );
  return r.rows;
}

/**
 * Send everything queued, through the real dispatcher and templates, at noon in Chicago. With
 * `down`, every send fails as the provider being unreachable does.
 */
export async function sendQueued(down = false): Promise<EmailSendInput[]> {
  const { dispatchQueuedMessages } = await vi.importActual<
    typeof import("../../server/lib/notifications/dispatch")
  >("../../server/lib/notifications/dispatch");
  const sent: EmailSendInput[] = [];
  const noon = new Date();
  noon.setUTCHours(18, 0, 0, 0);
  await dispatchQueuedMessages({
    now: noon,
    transport: async (mail) => {
      if (down) {
        return { ok: false, error: { kind: "network", message: "down" } };
      }
      sent.push(mail);
      return {
        ok: true,
        value: { providerMessageId: `re_${mail.idempotencyKey}` },
      };
    },
  });
  return sent.sort((a, b) => a.to.localeCompare(b.to));
}
