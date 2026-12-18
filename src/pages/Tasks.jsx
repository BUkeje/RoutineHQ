import { useState } from "react";

import CategorySelect from "../components/CategorySelect";
import { EditIcon, TrashIcon } from "../components/Icons";
import TaskMeta from "../components/TaskMeta";
import { getTodayDate } from "../utils/dates";
import { filterTasks, sortTasks } from "../utils/tasks";

const noFilters = { query: "", status: "", priority: "", category: "" };

function Tasks({ tasks, onToggleTask, onDeleteTask, onEditTask }) {
  const [filters, setFilters] = useState(noFilters);

  const shownTasks = sortTasks(filterTasks(tasks, filters, getTodayDate()));

  function setFilter(name, value) {
    setFilters({ ...filters, [name]: value });
  }

  return (
    <main className="tasks-page">
      <section className="page-header">
        <div>
          <h1>Tasks</h1>
          <p>Manage your tasks and keep track of what needs to get done.</p>
        </div>
      </section>

      {tasks.length > 0 && (
        <section className="filters">
          <input
            className="task-input filter-search"
            type="search"
            placeholder="Search tasks"
            aria-label="Search tasks"
            value={filters.query}
            onChange={(event) => setFilter("query", event.target.value)}
          />

          <select
            className="task-input"
            aria-label="Filter by status"
            value={filters.status}
            onChange={(event) => setFilter("status", event.target.value)}
          >
            <option value="">Any status</option>
            <option value="open">Open</option>
            <option value="overdue">Overdue</option>
            <option value="completed">Completed</option>
          </select>

          <select
            className="task-input"
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(event) => setFilter("priority", event.target.value)}
          >
            <option value="">Any priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <CategorySelect
            aria-label="Filter by category"
            value={filters.category}
            onChange={(value) => setFilter("category", value)}
            emptyLabel="Any category"
          />
        </section>
      )}

      <section className="tasks-list">
        {tasks.length === 0 ? (
          <div className="empty-page">
            <h2>No tasks yet</h2>
            <p>Create your first task to get started.</p>
          </div>
        ) : shownTasks.length === 0 ? (
          <div className="empty-page">
            <h2>No matching tasks</h2>

            <button
              className="edit-button"
              onClick={() => setFilters(noFilters)}
            >
              Clear filters
            </button>
          </div>
        ) : (
          shownTasks.map((task) => (
            <div
              className={`task-page-card ${task.completed ? "completed" : ""}`}
              key={task.id}
            >
              <div className="task-page-info">
                <button
                  className="task-checkbox"
                  onClick={() => onToggleTask(task.id)}
                >
                  {task.completed ? "✓" : ""}
                </button>

                <div className="task-details">
                  <span className="task-name">{task.name}</span>
                  <TaskMeta task={task} />
                </div>
              </div>

              <div className="task-page-actions">
                <button
                  className="edit-button icon-button"
                  onClick={() => onEditTask(task)}
                  aria-label={`Edit ${task.name}`}
                  title="Edit"
                >
                  <EditIcon />
                </button>

                <button
                  className="delete-button icon-button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Delete ${task.name}`}
                  title="Delete"
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  );
}

export default Tasks;
