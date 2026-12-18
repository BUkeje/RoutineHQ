const priorityRank = { high: 0, medium: 1, low: 2 };

// Unfinished first, then earliest due date (undated last), then priority.
function compareTasks(a, b) {
  if (a.completed !== b.completed) {
    return a.completed ? 1 : -1;
  }

  // Undated tasks get a far-future date so they sort after dated ones.
  const dateOrder = (a.dueDate || "9999-99-99").localeCompare(
    b.dueDate || "9999-99-99",
  );

  if (dateOrder !== 0) {
    return dateOrder;
  }

  return (
    priorityRank[a.priority ?? "medium"] - priorityRank[b.priority ?? "medium"]
  );
}

// Returns a sorted copy, so the saved list is left as it was.
export function sortTasks(tasks) {
  return [...tasks].sort(compareTasks);
}

// Undated tasks, tasks due today, and unfinished overdue tasks.
export function getTodaysTasks(tasks, today) {
  return tasks.filter(
    (task) =>
      !task.dueDate ||
      task.dueDate === today ||
      (task.dueDate < today && !task.completed),
  );
}

// An empty filter value means "don't filter on this".
export function filterTasks(tasks, { query, status, priority, category }, today) {
  const search = query.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesStatus =
      !status ||
      (status === "open" && !task.completed) ||
      (status === "completed" && task.completed) ||
      (status === "overdue" &&
        !task.completed &&
        Boolean(task.dueDate) &&
        task.dueDate < today);

    return (
      matchesStatus &&
      task.name.toLowerCase().includes(search) &&
      (!priority || (task.priority ?? "medium") === priority) &&
      (!category || task.category === category)
    );
  });
}
