import type { SubmissionCalendar } from "@/lib/streak";

const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql/";

const USER_PROFILE_CALENDAR_QUERY = `query userProfileCalendar($username: String!) {
  matchedUser(username: $username) {
    username
    userCalendar {
      totalActiveDays
      submissionCalendar
    }
  }
}`;

export type LeetCodeErrorCode = "NOT_FOUND" | "UPSTREAM" | "BAD_DATA";

export class LeetCodeError extends Error {
  constructor(
    public readonly code: LeetCodeErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "LeetCodeError";
  }
}

export interface LeetCodeCalendar {
  username: string;
  totalActiveDays: number;
  submissionCalendar: SubmissionCalendar;
}

type FetchLike = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

export async function fetchLeetCodeCalendar(
  username: string,
  fetchImpl: FetchLike = fetch,
): Promise<LeetCodeCalendar> {
  let response: Response;

  try {
    response = await fetchImpl(LEETCODE_GRAPHQL_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        referer: "https://leetcode.com/",
        "user-agent": "statfolio/0.1 (+https://github.com/Cyrus-Krispin/statfolio)",
      },
      body: JSON.stringify({
        query: USER_PROFILE_CALENDAR_QUERY,
        variables: { username },
      }),
      signal: AbortSignal.timeout(6_000),
    });
  } catch {
    throw new LeetCodeError("UPSTREAM", "LeetCode unavailable");
  }

  if (!response.ok) {
    throw new LeetCodeError("UPSTREAM", "LeetCode unavailable");
  }

  const payload = await readJson(response);
  const data = getRecord(payload.data);
  const matchedUser = data ? data.matchedUser : undefined;
  const hasErrors = Array.isArray(payload.errors) && payload.errors.length > 0;

  if (!matchedUser && hasErrors) {
    throw new LeetCodeError("UPSTREAM", "LeetCode unavailable");
  }

  if (!matchedUser) {
    throw new LeetCodeError("NOT_FOUND", "User not found");
  }

  const user = requireRecord(matchedUser, "matchedUser");
  const userCalendar = requireRecord(user.userCalendar, "userCalendar");
  const responseUsername = typeof user.username === "string" ? user.username : username;
  const totalActiveDays =
    typeof userCalendar.totalActiveDays === "number"
      ? userCalendar.totalActiveDays
      : 0;

  return {
    username: responseUsername,
    totalActiveDays,
    submissionCalendar: parseSubmissionCalendar(userCalendar.submissionCalendar),
  };
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    const payload: unknown = await response.json();
    return requireRecord(payload, "LeetCode response");
  } catch {
    throw new LeetCodeError("BAD_DATA", "Could not read LeetCode response");
  }
}

function parseSubmissionCalendar(value: unknown): SubmissionCalendar {
  const parsed: unknown =
    typeof value === "string" ? parseCalendarJson(value) : value;
  const calendar = requireRecord(parsed, "submissionCalendar");
  const normalized: SubmissionCalendar = {};

  for (const [key, count] of Object.entries(calendar)) {
    const numericKey = Number(key);
    const numericCount = Number(count);

    if (Number.isFinite(numericKey) && Number.isFinite(numericCount)) {
      normalized[String(numericKey)] = numericCount;
    }
  }

  return normalized;
}

function parseCalendarJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    throw new LeetCodeError("BAD_DATA", "Could not parse submission calendar");
  }
}

function requireRecord(value: unknown, label: string): Record<string, unknown> {
  const record = getRecord(value);

  if (!record) {
    throw new LeetCodeError("BAD_DATA", `Invalid ${label}`);
  }

  return record;
}

function getRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}
