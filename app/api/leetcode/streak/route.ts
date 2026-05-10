import { fetchLeetCodeCalendar } from "@/lib/leetcode";
import {
  calculateCurrentStreak,
  getLastSubmissionDate,
  getRecentActivity,
} from "@/lib/streak";
import {
  type CardTheme,
  renderErrorCard,
  renderStreakCard,
} from "@/lib/svg";

export const runtime = "nodejs";

const SUCCESS_HEADERS = {
  "content-type": "image/svg+xml; charset=utf-8",
  "cache-control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
  "x-content-type-options": "nosniff",
};

const ERROR_HEADERS = {
  "content-type": "image/svg+xml; charset=utf-8",
  "cache-control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600",
  "x-content-type-options": "nosniff",
};

const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{1,32}$/;

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const username = url.searchParams.get("username")?.trim() ?? "";
  const theme = parseTheme(url.searchParams.get("theme"));
  const hideBorder = parseBoolean(url.searchParams.get("hide_border"));

  if (!username) {
    return svgResponse(
      renderErrorCard(
        "Missing username",
        "Add ?username=your-leetcode-handle",
        theme,
        hideBorder,
      ),
      ERROR_HEADERS,
    );
  }

  if (!USERNAME_PATTERN.test(username)) {
    return svgResponse(
      renderErrorCard(
        "Invalid username",
        "Use letters, numbers, underscores, or hyphens",
        theme,
        hideBorder,
      ),
      ERROR_HEADERS,
    );
  }

  try {
    const calendar = await fetchLeetCodeCalendar(username);
    const today = new Date();
    const streak = calculateCurrentStreak(calendar.submissionCalendar, today);

    return svgResponse(
      renderStreakCard(
        {
          username: calendar.username,
          streak,
          totalActiveDays: calendar.totalActiveDays,
          today,
          lastSubmissionDate: getLastSubmissionDate(calendar.submissionCalendar),
          recentActivity: getRecentActivity(calendar.submissionCalendar, today, 14),
        },
        theme,
        hideBorder,
      ),
      SUCCESS_HEADERS,
    );
  } catch (error) {
    return svgResponse(
      renderErrorCard(
        getPublicErrorMessage(error),
        getPublicErrorDetail(error),
        theme,
        hideBorder,
      ),
      ERROR_HEADERS,
    );
  }
}

function svgResponse(svg: string, headers: HeadersInit): Response {
  return new Response(svg, { headers });
}

function parseTheme(value: string | null): CardTheme {
  return value === "light" ? "light" : "dark";
}

function parseBoolean(value: string | null): boolean {
  return value === "true" || value === "1";
}

function getPublicErrorMessage(error: unknown): string {
  return getErrorCode(error) === "NOT_FOUND" ? "User not found" : "LeetCode unavailable";
}

function getPublicErrorDetail(error: unknown): string {
  return getErrorCode(error) === "NOT_FOUND"
    ? "Check the LeetCode username"
    : "Could not load the submission calendar";
}

function getErrorCode(error: unknown): string | undefined {
  return error && typeof error === "object" && "code" in error
    ? String(error.code)
    : undefined;
}
