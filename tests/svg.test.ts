import { describe, expect, it } from "vitest";
import { renderErrorCard, renderStreakCard } from "@/lib/svg";
import { dateToLeetCodeDayKey } from "@/lib/streak";

describe("svg rendering", () => {
  it("escapes user-controlled text in success cards", () => {
    const today = new Date(Date.UTC(2026, 4, 11, 12));
    const svg = renderStreakCard(
      {
        username: `a<&"'>`,
        streak: 1,
        totalActiveDays: 12,
        today,
        lastSubmissionDate: today,
        recentActivity: [
          {
            key: dateToLeetCodeDayKey(today),
            date: today,
            count: 1,
          },
        ],
      },
      "dark",
      false,
    );

    expect(svg).toContain("a&lt;&amp;&quot;&#39;&gt;");
    expect(svg).not.toContain(`a<&"'>`);
  });

  it("escapes user-controlled text in error cards", () => {
    const svg = renderErrorCard(
      `Missing <username> & "handle"`,
      `Use 'safe' characters`,
      "light",
      false,
    );

    expect(svg).toContain("Missing &lt;username&gt; &amp; &quot;handle&quot;");
    expect(svg).toContain("Use &#39;safe&#39; characters");
  });

  it("can hide the outer border", () => {
    const svg = renderErrorCard("Missing username", "Add username", "dark", true);

    expect(svg).not.toContain("stroke=");
  });
});
