const SECONDS_PER_DAY = 86_400;

export type SubmissionCalendar = Record<string, number>;

export interface ActivityDay {
  key: string;
  date: Date;
  count: number;
}

export function dateToLeetCodeDayKey(date: Date): string {
  return String(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) /
      1000,
  );
}

export function calculateCurrentStreak(
  calendar: SubmissionCalendar,
  today = new Date(),
): number {
  let key = Number(dateToLeetCodeDayKey(today));
  let streak = 0;

  while (calendar[String(key)] > 0) {
    streak += 1;
    key -= SECONDS_PER_DAY;
  }

  return streak;
}

export function getRecentActivity(
  calendar: SubmissionCalendar,
  today = new Date(),
  days = 14,
): ActivityDay[] {
  const todayKey = Number(dateToLeetCodeDayKey(today));
  const activity: ActivityDay[] = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const key = todayKey - offset * SECONDS_PER_DAY;
    const stringKey = String(key);

    activity.push({
      key: stringKey,
      date: new Date(key * 1000),
      count: Math.max(0, calendar[stringKey] ?? 0),
    });
  }

  return activity;
}

export function getLastSubmissionDate(
  calendar: SubmissionCalendar,
): Date | null {
  const latestKey = Object.entries(calendar).reduce<number | null>(
    (latest, [key, count]) => {
      const numericKey = Number(key);

      if (!Number.isFinite(numericKey) || count <= 0) {
        return latest;
      }

      return latest === null || numericKey > latest ? numericKey : latest;
    },
    null,
  );

  return latestKey === null ? null : new Date(latestKey * 1000);
}
