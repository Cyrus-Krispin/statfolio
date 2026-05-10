import { describe, expect, it, vi } from "vitest";
import { fetchLeetCodeCalendar } from "@/lib/leetcode";

describe("fetchLeetCodeCalendar", () => {
  it("normalizes a successful LeetCode calendar response", async () => {
    const fetchImpl = mockJsonResponse({
      data: {
        matchedUser: {
          username: "alice",
          userCalendar: {
            totalActiveDays: 7,
            submissionCalendar: '{"1767225600": 2, "1767139200": 1}',
          },
        },
      },
    });

    await expect(fetchLeetCodeCalendar("alice", fetchImpl)).resolves.toEqual({
      username: "alice",
      totalActiveDays: 7,
      submissionCalendar: {
        "1767225600": 2,
        "1767139200": 1,
      },
    });
  });

  it("maps a missing user to NOT_FOUND", async () => {
    const fetchImpl = mockJsonResponse({
      data: {
        matchedUser: null,
      },
    });

    await expect(fetchLeetCodeCalendar("missing", fetchImpl)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("maps GraphQL errors to an upstream failure", async () => {
    const fetchImpl = mockJsonResponse({
      errors: [{ message: "no permission to check the calendar." }],
      data: {
        matchedUser: null,
      },
    });

    await expect(fetchLeetCodeCalendar("leetcode", fetchImpl)).rejects.toMatchObject({
      code: "UPSTREAM",
    });
  });

  it("rejects malformed submission calendars", async () => {
    const fetchImpl = mockJsonResponse({
      data: {
        matchedUser: {
          username: "alice",
          userCalendar: {
            totalActiveDays: 7,
            submissionCalendar: "{not-json",
          },
        },
      },
    });

    await expect(fetchLeetCodeCalendar("alice", fetchImpl)).rejects.toMatchObject({
      code: "BAD_DATA",
    });
  });

  it("maps fetch failures to an upstream failure", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("network down");
    });

    await expect(fetchLeetCodeCalendar("alice", fetchImpl)).rejects.toMatchObject({
      code: "UPSTREAM",
    });
  });
});

function mockJsonResponse(payload: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(payload), { status: 200 }));
}
