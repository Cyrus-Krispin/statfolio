import { describe, expect, it } from "vitest";
import {
  calculateCurrentStreak,
  dateToLeetCodeDayKey,
  getLastSubmissionDate,
  getRecentActivity,
  type SubmissionCalendar,
} from "@/lib/streak";

describe("calculateCurrentStreak", () => {
  it("counts a submission today", () => {
    const today = utcDate(2026, 5, 11);
    const calendar = calendarFor([
      [today, 3],
    ]);

    expect(calculateCurrentStreak(calendar, today)).toBe(1);
  });

  it("counts consecutive days backward from today", () => {
    const today = utcDate(2026, 5, 11);
    const calendar = calendarFor([
      [utcDate(2026, 5, 11), 1],
      [utcDate(2026, 5, 10), 2],
      [utcDate(2026, 5, 9), 1],
      [utcDate(2026, 5, 7), 8],
    ]);

    expect(calculateCurrentStreak(calendar, today)).toBe(3);
  });

  it("returns zero when today has no submission", () => {
    const today = utcDate(2026, 5, 11);
    const calendar = calendarFor([
      [utcDate(2026, 5, 10), 2],
      [utcDate(2026, 5, 9), 2],
    ]);

    expect(calculateCurrentStreak(calendar, today)).toBe(0);
  });

  it("stops at the first missing day", () => {
    const today = utcDate(2026, 5, 11);
    const calendar = calendarFor([
      [utcDate(2026, 5, 11), 1],
      [utcDate(2026, 5, 10), 1],
      [utcDate(2026, 5, 8), 1],
    ]);

    expect(calculateCurrentStreak(calendar, today)).toBe(2);
  });

  it("returns zero for an empty calendar", () => {
    expect(calculateCurrentStreak({}, utcDate(2026, 5, 11))).toBe(0);
  });

  it("handles a streak across a year boundary", () => {
    const today = utcDate(2026, 1, 1);
    const calendar = calendarFor([
      [utcDate(2026, 1, 1), 1],
      [utcDate(2025, 12, 31), 1],
      [utcDate(2025, 12, 30), 1],
    ]);

    expect(calculateCurrentStreak(calendar, today)).toBe(3);
  });
});

describe("activity helpers", () => {
  it("returns recent activity in chronological order", () => {
    const today = utcDate(2026, 5, 11);
    const calendar = calendarFor([
      [utcDate(2026, 5, 10), 2],
      [utcDate(2026, 5, 11), 5],
    ]);

    expect(getRecentActivity(calendar, today, 2).map((day) => day.count)).toEqual([
      2,
      5,
    ]);
  });

  it("finds the latest positive submission date", () => {
    const calendar = calendarFor([
      [utcDate(2026, 5, 9), 0],
      [utcDate(2026, 5, 10), 1],
      [utcDate(2026, 5, 11), 4],
    ]);

    expect(getLastSubmissionDate(calendar)?.toISOString()).toBe(
      "2026-05-11T00:00:00.000Z",
    );
  });
});

function utcDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day, 12));
}

function calendarFor(entries: Array<[Date, number]>): SubmissionCalendar {
  return Object.fromEntries(
    entries.map(([date, count]) => [dateToLeetCodeDayKey(date), count]),
  );
}
