import type { ActivityDay } from "@/lib/streak";

export type CardTheme = "dark" | "light";

interface Palette {
  background: string;
  border: string;
  text: string;
  muted: string;
  quiet: string;
  accent: string;
  accentSoft: string;
  success: string;
  danger: string;
}

export interface StreakCardData {
  username: string;
  streak: number;
  totalActiveDays: number;
  today: Date;
  lastSubmissionDate: Date | null;
  recentActivity: ActivityDay[];
}

const THEMES: Record<CardTheme, Palette> = {
  dark: {
    background: "#151712",
    border: "#343a2d",
    text: "#f7f7ef",
    muted: "#aab39e",
    quiet: "#272c22",
    accent: "#f4b942",
    accentSoft: "#3a321f",
    success: "#58d68d",
    danger: "#ff7a7a",
  },
  light: {
    background: "#fbfcf8",
    border: "#d8decd",
    text: "#1f241b",
    muted: "#66715d",
    quiet: "#edf1e7",
    accent: "#c5791a",
    accentSoft: "#fff0cf",
    success: "#258f56",
    danger: "#bf3d3d",
  },
};

export function escapeSvg(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderStreakCard(
  data: StreakCardData,
  theme: CardTheme,
  hideBorder: boolean,
): string {
  const palette = THEMES[theme];
  const username = escapeSvg(truncate(data.username, 24));
  const updated = formatDate(data.today);
  const lastActive = data.lastSubmissionDate
    ? formatDate(data.lastSubmissionDate)
    : "No submissions";
  const streakText = String(data.streak);
  const streakFontSize = streakText.length > 3 ? 48 : 58;
  const activityRects = renderActivityRects(data.recentActivity, palette);
  const border = hideBorder
    ? ""
    : `<rect x="0.5" y="0.5" width="459" height="159" rx="12" fill="none" stroke="${palette.border}" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="160" viewBox="0 0 460 160" role="img" aria-label="LeetCode streak card for ${username}">
  <title>LeetCode streak for ${username}</title>
  <rect width="460" height="160" rx="12" fill="${palette.background}" />
  ${border}
  <text x="24" y="34" fill="${palette.accent}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="700">LeetCode streak</text>
  <text x="24" y="58" fill="${palette.muted}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="14">@${username}</text>
  <text x="24" y="116" fill="${palette.text}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="${streakFontSize}" font-weight="800">${streakText}</text>
  <text x="128" y="98" fill="${palette.text}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="18" font-weight="700">days</text>
  <text x="128" y="121" fill="${palette.muted}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="15">in a row</text>
  <rect x="258" y="24" width="178" height="112" rx="10" fill="${palette.quiet}" />
  <text x="276" y="50" fill="${palette.muted}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="12" font-weight="700">TOTAL ACTIVE</text>
  <text x="276" y="75" fill="${palette.text}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="23" font-weight="800">${data.totalActiveDays}</text>
  <text x="276" y="96" fill="${palette.muted}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="12">Last active: ${escapeSvg(lastActive)}</text>
  <g aria-label="Recent submission activity">${activityRects}</g>
  <text x="24" y="144" fill="${palette.muted}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="12">Updated ${escapeSvg(updated)}</text>
</svg>`;
}

export function renderErrorCard(
  message: string,
  detail: string,
  theme: CardTheme,
  hideBorder: boolean,
): string {
  const palette = THEMES[theme];
  const safeMessage = escapeSvg(truncate(message, 42));
  const safeDetail = escapeSvg(truncate(detail, 58));
  const border = hideBorder
    ? ""
    : `<rect x="0.5" y="0.5" width="459" height="159" rx="12" fill="none" stroke="${palette.border}" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="160" viewBox="0 0 460 160" role="img" aria-label="${safeMessage}">
  <title>${safeMessage}</title>
  <rect width="460" height="160" rx="12" fill="${palette.background}" />
  ${border}
  <circle cx="48" cy="52" r="18" fill="${palette.accentSoft}" />
  <text x="42" y="59" fill="${palette.danger}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="800">!</text>
  <text x="78" y="48" fill="${palette.accent}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="700">Statfolio</text>
  <text x="78" y="77" fill="${palette.text}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="24" font-weight="800">${safeMessage}</text>
  <text x="78" y="104" fill="${palette.muted}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="14">${safeDetail}</text>
  <text x="24" y="140" fill="${palette.muted}" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="12">LeetCode streak card</text>
</svg>`;
}

function renderActivityRects(activity: ActivityDay[], palette: Palette): string {
  const maxCount = Math.max(1, ...activity.map((day) => day.count));

  return activity
    .map((day, index) => {
      const x = 276 + index * 11;
      const intensity = day.count > 0 ? 0.36 + (day.count / maxCount) * 0.56 : 0.16;
      const fill = day.count > 0 ? palette.success : palette.background;

      return `<rect x="${x}" y="112" width="8" height="8" rx="2" fill="${fill}" opacity="${intensity.toFixed(2)}" />`;
    })
    .join("");
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function truncate(value: string, maxLength: number): string {
  return value.length <= maxLength ? value : `${value.slice(0, maxLength - 3)}...`;
}
