import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchLeetCodeCalendar } from "@/lib/leetcode";
import { dateToLeetCodeDayKey, type SubmissionCalendar } from "@/lib/streak";
import { GET } from "@/app/api/leetcode/streak/route";

vi.mock("@/lib/leetcode", () => ({
  fetchLeetCodeCalendar: vi.fn(),
}));

const mockedFetchLeetCodeCalendar = vi.mocked(fetchLeetCodeCalendar);

describe("GET /api/leetcode/streak", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2026, 4, 11, 12)));
    mockedFetchLeetCodeCalendar.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns a cacheable SVG streak card", async () => {
    mockedFetchLeetCodeCalendar.mockResolvedValue({
      username: "alice",
      totalActiveDays: 12,
      submissionCalendar: calendarFor([
        [new Date(Date.UTC(2026, 4, 11, 12)), 4],
        [new Date(Date.UTC(2026, 4, 10, 12)), 1],
      ]),
    });

    const response = await GET(
      new Request("http://localhost/api/leetcode/streak?username=alice&theme=light"),
    );
    const body = await response.text();

    expect(response.headers.get("content-type")).toContain("image/svg+xml");
    expect(response.headers.get("cache-control")).toContain("s-maxage=3600");
    expect(body).toContain("@alice");
    expect(body).toContain(">2</text>");
  });

  it("returns an SVG error card when username is missing", async () => {
    const response = await GET(new Request("http://localhost/api/leetcode/streak"));
    const body = await response.text();

    expect(mockedFetchLeetCodeCalendar).not.toHaveBeenCalled();
    expect(response.headers.get("content-type")).toContain("image/svg+xml");
    expect(body).toContain("Missing username");
  });

  it("returns an SVG error card when LeetCode is unavailable", async () => {
    mockedFetchLeetCodeCalendar.mockRejectedValue(
      Object.assign(new Error("blocked"), { code: "UPSTREAM" }),
    );

    const response = await GET(
      new Request("http://localhost/api/leetcode/streak?username=alice"),
    );
    const body = await response.text();

    expect(body).toContain("LeetCode unavailable");
  });

  it("honors hide_border in route output", async () => {
    mockedFetchLeetCodeCalendar.mockResolvedValue({
      username: "alice",
      totalActiveDays: 12,
      submissionCalendar: calendarFor([
        [new Date(Date.UTC(2026, 4, 11, 12)), 4],
      ]),
    });

    const response = await GET(
      new Request(
        "http://localhost/api/leetcode/streak?username=alice&hide_border=true",
      ),
    );
    const body = await response.text();

    expect(body).not.toContain("stroke=");
  });
});

function calendarFor(entries: Array<[Date, number]>): SubmissionCalendar {
  return Object.fromEntries(
    entries.map(([date, count]) => [dateToLeetCodeDayKey(date), count]),
  );
}
