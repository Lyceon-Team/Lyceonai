/**
 * "Sync to your calendar": the right panel's card for subscribing to the study plan from
 * Google Calendar, Apple Calendar or Outlook.
 *
 * @spec [owner brief "Study Calendar Export (iCal / Google Calendar / Outlook)" (2026-12-08):
 *        "a 'Sync to your calendar' control: Google, Apple, Outlook, Copy link", "Reset link";
 *        owner rulings of 2026-12-08 (SCL-291): students 13+ only; DESIGN.md §5 (4+
 *        choices → a dropdown; one filled primary per screen, so outline and links here; text
 *        ≥14px; tokens only; empty, loading and error states); Doc 05F §17.7 (sheets, not modals)]
 *        | @implemented [2026-12-08]
 *
 * plain English: four states.
 *   - Loading: a still skeleton. Error: a Notice with Try again.
 *   - No link: one line on what it does and a "Get calendar link" button.
 *   - Just made (or reset): an "Add to calendar" dropdown with Google Calendar, Apple
 *     Calendar, Outlook and Copy link, the privacy line, and Reset link / Turn off.
 *   - Live, made earlier: the date it was made, and Reset link / Turn off. The server keeps
 *     only a hash, so the old URL cannot be shown again; adding the plan somewhere new means a
 *     new link, and the card says the old one stops working.
 * The URL lives only in this component's state for the visit that made it.
 *
 * Under 13: nothing renders (the server refuses too: no feed, no link, 403). Edge cases: a
 * clipboard the browser refuses leaves "Copy link" saying so rather than claiming success.
 */
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { feedSubscribeLinks } from "@lyceon/shared/calendar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STUDENT_MENU_ITEM_CLASS } from "@/components/layout/HeaderUserMenu";
import { useActiveThemeLock } from "@/components/layout/theme-lock";
import { Notice } from "@/components/student-ui/Notice";
import { useSupabaseAuth } from "@/contexts/SupabaseAuthContext";
import {
  useCalendarFeedStatus,
  useIssueCalendarFeed,
  useRevokeCalendarFeed,
} from "../api";
import { PANEL_H2 } from "./StudentChrome";

const BODY = "m-0 text-lyc-body text-lyc-ink";

function madeOn(createdAt: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(createdAt));
}

export function CalendarSyncCard(): JSX.Element | null {
  const { user } = useSupabaseAuth();
  const eligible = user?.is_under_13 === false;
  const status = useCalendarFeedStatus({ enabled: eligible });
  const issue = useIssueCalendarFeed();
  const revoke = useRevokeCalendarFeed();
  const [url, setUrl] = useState<string | null>(null);
  const [copy, setCopy] = useState<"idle" | "copied" | "refused">("idle");
  const themeLock = useActiveThemeLock();

  if (!eligible) return null;

  const make = (): void => {
    setCopy("idle");
    issue.mutate(undefined, { onSuccess: (issued) => setUrl(issued.url) });
  };
  const turnOff = (): void => {
    revoke.mutate(undefined, { onSuccess: () => setUrl(null) });
  };

  let body: JSX.Element;
  if (status.isPending) {
    body = (
      <Skeleton
        variant="lyc"
        className="h-24 w-full"
        data-testid="calendar-sync-loading"
      />
    );
  } else if (status.isError) {
    body = (
      <Notice
        tone="danger"
        title="Couldn't load calendar sync."
        actionLabel="Try again"
        onAction={() => void status.refetch()}
      />
    );
  } else if (url !== null) {
    const links = feedSubscribeLinks(url);
    body = (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="lyc-outline"
              className="w-full justify-between"
              data-testid="calendar-sync-add"
            >
              Add to calendar
              <ChevronDown aria-hidden="true" className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-60 border-lyc-rule bg-lyc-sheet text-lyc-ink"
            portalClassName="lyc contents"
            portalThemeLock={themeLock}
            data-testid="calendar-sync-menu"
          >
            <DropdownMenuItem
              asChild
              className={`${STUDENT_MENU_ITEM_CLASS} text-lyc-body`}
            >
              <a
                href={links.google}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="calendar-sync-google"
              >
                Google Calendar
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className={`${STUDENT_MENU_ITEM_CLASS} text-lyc-body`}
            >
              <a href={links.apple} data-testid="calendar-sync-apple">
                Apple Calendar
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className={`${STUDENT_MENU_ITEM_CLASS} text-lyc-body`}
            >
              <a
                href={links.outlook}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="calendar-sync-outlook"
              >
                Outlook
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              className={`${STUDENT_MENU_ITEM_CLASS} text-lyc-body`}
              onSelect={() => {
                const clipboard = navigator.clipboard;
                if (clipboard === undefined) {
                  setCopy("refused");
                  return;
                }
                clipboard.writeText(links.copy).then(
                  () => setCopy("copied"),
                  () => setCopy("refused"),
                );
              }}
              data-testid="calendar-sync-copy"
            >
              Copy link
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {copy === "idle" ? null : (
          <p className={BODY} role="status" data-testid="calendar-sync-copied">
            {copy === "copied"
              ? "Link copied."
              : "Your browser didn't allow copying. Use one of the calendar options."}
          </p>
        )}
        <p className={BODY}>
          Anyone with this link can see your study plan, so keep it to yourself.
          Calendar apps update it every few hours.
        </p>
      </>
    );
  } else if (status.data.status === "active") {
    body = (
      <p className={BODY} data-testid="calendar-sync-active">
        Synced since {madeOn(status.data.created_at)}. To add your plan
        somewhere else, reset the link. The old one stops working.
      </p>
    );
  } else {
    body = (
      <>
        <p className={BODY}>
          See your study plan in Google Calendar, Apple Calendar or Outlook.
        </p>
        <Button
          type="button"
          variant="lyc-outline"
          onClick={make}
          disabled={issue.isPending}
          aria-busy={issue.isPending || undefined}
          data-testid="calendar-sync-get"
        >
          Get calendar link
        </Button>
      </>
    );
  }

  const live =
    url !== null || (status.isSuccess && status.data.status === "active");

  return (
    <section
      aria-labelledby="calendar-sync-h"
      className="flex flex-col gap-3"
      data-testid="calendar-sync"
    >
      <h2 id="calendar-sync-h" className={PANEL_H2}>
        Sync to your calendar
      </h2>
      {body}
      {issue.isError ? (
        <Notice tone="danger" title="Couldn't make a calendar link." />
      ) : null}
      {revoke.isError ? (
        <Notice tone="danger" title="Couldn't turn calendar sync off." />
      ) : null}
      {live ? (
        <div className="flex flex-wrap gap-4">
          <Button
            type="button"
            variant="lyc-link"
            onClick={make}
            disabled={issue.isPending}
            aria-busy={issue.isPending || undefined}
            data-testid="calendar-sync-reset"
          >
            Reset link
          </Button>
          <Button
            type="button"
            variant="lyc-link"
            onClick={turnOff}
            disabled={revoke.isPending}
            aria-busy={revoke.isPending || undefined}
            data-testid="calendar-sync-off"
          >
            Turn off
          </Button>
        </div>
      ) : null}
    </section>
  );
}
