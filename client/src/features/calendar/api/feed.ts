/**
 * The calendar subscription link: read whether one is live, make (or reset) it, turn it off.
 *
 * @spec [owner brief "Study Calendar Export (iCal / Google Calendar / Outlook)" (2026-12-08);
 *        Doc 05F §17.7 (server state through the query layer)] | @implemented [2026-12-08]
 *
 * plain English: three calls to `/api/calendar/feed`, each parsed against its shared schema.
 * The link's URL arrives ONLY in the response to making it (the server keeps a hash), so the
 * make/reset mutation hands its result to the caller and never stores it in the query cache:
 * the cache holds `{status, created_at}` and nothing a later render could leak. No retry on the
 * make/reset: a retried POST would reset a link the student just made.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  calendarFeedIssueResponseSchema,
  calendarFeedStatusResponseSchema,
  type CalendarFeedIssueResponse,
  type CalendarFeedStatusResponse,
} from "@lyceon/shared/calendar";
import { ENTITLEMENT_DENIAL_INLINE_META } from "@/components/billing/upgrade-modal";
import { apiRequest } from "@/lib/queryClient";
import { parsed } from "./client";
import { calendarKeys } from "./keys";

const FEED_ROOT = "/api/calendar/feed";

async function fetchCalendarFeedStatus(): Promise<CalendarFeedStatusResponse> {
  const response = await apiRequest(FEED_ROOT);
  return parsed(
    response,
    calendarFeedStatusResponseSchema,
    "GET /api/calendar/feed",
  );
}

async function postCalendarFeed(): Promise<CalendarFeedIssueResponse> {
  const response = await apiRequest(FEED_ROOT, { method: "POST" });
  return parsed(
    response,
    calendarFeedIssueResponseSchema,
    "POST /api/calendar/feed",
  );
}

async function deleteCalendarFeed(): Promise<CalendarFeedStatusResponse> {
  const response = await apiRequest(FEED_ROOT, { method: "DELETE" });
  return parsed(
    response,
    calendarFeedStatusResponseSchema,
    "DELETE /api/calendar/feed",
  );
}

export function useCalendarFeedStatus(options: { enabled: boolean }) {
  return useQuery<CalendarFeedStatusResponse, Error>({
    meta: ENTITLEMENT_DENIAL_INLINE_META,
    queryKey: calendarKeys.feed(),
    queryFn: fetchCalendarFeedStatus,
    enabled: options.enabled,
  });
}

/** Make the link, or reset it (the old one stops working). Resolves with the URL, once. */
export function useIssueCalendarFeed() {
  const queryClient = useQueryClient();
  return useMutation<CalendarFeedIssueResponse, Error, void>({
    meta: ENTITLEMENT_DENIAL_INLINE_META,
    mutationFn: postCalendarFeed,
    retry: false,
    onSuccess: (issued) => {
      // The cache learns that a link is live and since when — never the link.
      queryClient.setQueryData<CalendarFeedStatusResponse>(
        calendarKeys.feed(),
        {
          status: "active",
          created_at: issued.created_at,
        },
      );
    },
  });
}

export function useRevokeCalendarFeed() {
  const queryClient = useQueryClient();
  return useMutation<CalendarFeedStatusResponse, Error, void>({
    mutationFn: deleteCalendarFeed,
    retry: 1,
    onSuccess: (status) => {
      queryClient.setQueryData<CalendarFeedStatusResponse>(
        calendarKeys.feed(),
        status,
      );
    },
  });
}
