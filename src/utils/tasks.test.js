import { describe, expect, test } from "vitest";
import { filterTasks, getTodaysTasks, sortTasks } from "./tasks";

const today = "2026-06-15";

// Builds a task, so each test only states what matters to it.
function makeTask(name, details = {}) {
  return {
    name,
    completed: false,
    dueDate: "",
    priority: "medium",
    ...details,
  };
}

function names(tasks) {
  return tasks.map((task) => task.name);
}

describe("sortTasks", () => {
  test("puts unfinished tasks before completed ones", () => {
    const tasks = [makeTask("done", { completed: true }), makeTask("open")];

    expect(names(sortTasks(tasks))).toEqual(["open", "done"]);
  });

  test("orders by due date, with undated tasks last", () => {
    const tasks = [
      makeTask("undated"),
      makeTask("later", { dueDate: "2026-06-20" }),
      makeTask("sooner", { dueDate: "2026-06-10" }),
    ];

    expect(names(sortTasks(tasks))).toEqual(["sooner", "later", "undated"]);
  });

  test("breaks a date tie by priority", () => {
    const tasks = [
      makeTask("low", { priority: "low" }),
      makeTask("high", { priority: "high" }),
      makeTask("medium"),
    ];

    expect(names(sortTasks(tasks))).toEqual(["high", "medium", "low"]);
  });

  test("treats a task without a priority as medium", () => {
    const tasks = [
      makeTask("low", { priority: "low" }),
      { name: "old", completed: false },
      makeTask("high", { priority: "high" }),
    ];

    expect(names(sortTasks(tasks))).toEqual(["high", "old", "low"]);
  });

  test("does not change the original list", () => {
    const tasks = [makeTask("b", { priority: "low" }), makeTask("a")];

    sortTasks(tasks);

    expect(names(tasks)).toEqual(["b", "a"]);
  });
});

describe("getTodaysTasks", () => {
  test("keeps undated, due today and unfinished overdue tasks", () => {
    const tasks = [
      makeTask("undated"),
      makeTask("today", { dueDate: today }),
      makeTask("overdue", { dueDate: "2026-06-14" }),
      makeTask("finished late", { dueDate: "2026-06-14", completed: true }),
      makeTask("future", { dueDate: "2026-06-16" }),
    ];

    expect(names(getTodaysTasks(tasks, today))).toEqual([
      "undated",
      "today",
      "overdue",
    ]);
  });
});

describe("filterTasks", () => {
  const none = { query: "", status: "", priority: "", category: "" };
  const tasks = [
    makeTask("Write report", { category: "Work", priority: "high" }),
    makeTask("Run", { category: "Health", dueDate: "2026-06-10" }),
    makeTask("Read report", { completed: true, dueDate: "2026-06-10" }),
  ];
  const find = (filters) =>
    names(filterTasks(tasks, { ...none, ...filters }, today));

  test("returns everything when no filter is set", () => {
    expect(find({})).toEqual(["Write report", "Run", "Read report"]);
  });

  test("searches names without caring about capitals", () => {
    expect(find({ query: " REPORT " })).toEqual(["Write report", "Read report"]);
  });

  test("counts only unfinished past tasks as overdue", () => {
    expect(find({ status: "overdue" })).toEqual(["Run"]);
  });

  test("combines filters", () => {
    expect(find({ query: "report", category: "Work", priority: "high" })).toEqual(
      ["Write report"],
    );
  });
});
