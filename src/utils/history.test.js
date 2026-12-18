import { describe, expect, test } from "vitest";
import { buildDayRecord, getLevel, getStreak } from "./history";

// June 15, 2026 is a Monday.
const monday = "2026-06-15";

const routine = {
  id: 1,
  days: ["Monday", "Friday"],
  lastActiveDate: monday,
  tasks: [{ completed: true }, { completed: true }],
};

function day(...completedRoutines) {
  return { done: 0, total: 0, completedRoutines };
}

describe("buildDayRecord", () => {
  test("counts scheduled steps and marks finished routines", () => {
    expect(buildDayRecord([], [routine], monday)).toEqual({
      done: 2,
      total: 2,
      completedRoutines: [1],
    });
  });

  test("ignores checkmarks left from an earlier day", () => {
    const stale = { ...routine, lastActiveDate: "2026-06-12" };

    expect(buildDayRecord([], [stale], monday)).toEqual({
      done: 0,
      total: 2,
      completedRoutines: [],
    });
  });

  test("counts tasks finished that day and unfinished tasks that are due", () => {
    const tasks = [
      { completed: true, completedOn: monday },
      { completed: true, completedOn: "2026-06-01" },
      { completed: false, dueDate: "2026-06-10" },
      { completed: false, dueDate: "2026-06-20" },
      { completed: false, dueDate: "" },
    ];

    expect(buildDayRecord(tasks, [], monday)).toMatchObject({
      done: 1,
      total: 2,
    });
  });
});

describe("getStreak", () => {
  test("skips unscheduled days", () => {
    const history = { "2026-06-12": day(1), [monday]: day(1) };

    expect(getStreak(routine, history, monday)).toBe(2);
  });

  test("is not broken by an unfinished today", () => {
    const history = { "2026-06-12": day(1), [monday]: day() };

    expect(getStreak(routine, history, monday)).toBe(1);
  });

  test("ends at a missed scheduled day", () => {
    const history = { "2026-06-08": day(1), [monday]: day(1) };

    expect(getStreak(routine, history, monday)).toBe(1);
  });
});

test("getLevel shades from nothing to everything", () => {
  expect(getLevel(undefined)).toBe(0);
  expect(getLevel({ done: 1, total: 10 })).toBe(1);
  expect(getLevel({ done: 9, total: 10 })).toBe(3);
  expect(getLevel({ done: 3, total: 3 })).toBe(4);
});
