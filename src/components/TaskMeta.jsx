import { formatDate, getTodayDate } from "../utils/dates";

const priorityLabels = { low: "Low", medium: "Medium", high: "High" };

function TaskMeta({ task }) {
  // Tasks created before priorities existed count as medium.
  const priority = task.priority ?? "medium";
  const today = getTodayDate();
  const isOverdue =
    !task.completed && Boolean(task.dueDate) && task.dueDate < today;

  let dueLabel = "";

  if (task.dueDate === today) {
    dueLabel = "Due today";
  } else if (task.dueDate) {
    dueLabel = `${isOverdue ? "Overdue" : "Due"} · ${formatDate(task.dueDate)}`;
  }

  return (
    <span className="task-meta">
      <span className={`priority-badge ${priority}`}>
        {priorityLabels[priority]}
      </span>

      {task.category && (
        <span className="category-badge">{task.category}</span>
      )}

      {dueLabel && (
        <span className={`due-date ${isOverdue ? "overdue" : ""}`}>
          {dueLabel}
        </span>
      )}
    </span>
  );
}

export default TaskMeta;
