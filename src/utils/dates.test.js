import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { formatDate, getTodayDate } from "./dates";

// Freeze the clock so the results don't depend on when the tests run.
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 5, 15, 23, 30)); // June 15, 11:30 pm local
});

afterEach(() => {
  vi.useRealTimers();
});

describe("getTodayDate", () => {
  test("returns the local date, even late in the evening", () => {
    expect(getTodayDate()).toBe("2026-06-15");
  });
});

describe("formatDate", () => {
  test("shows the same day that was saved", () => {
    expect(formatDate("2026-06-18")).toBe("Jun 18");
  });

  test("adds the year when it is not the current one", () => {
    expect(formatDate("2027-03-01")).toBe("Mar 1, 2027");
  });
});
