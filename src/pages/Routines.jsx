import { useState } from "react";

import CategorySelect from "../components/CategorySelect";
import { ChevronIcon, EditIcon, TrashIcon } from "../components/Icons";
import { daysOfWeek } from "../utils/dates";
import { getStreak } from "../utils/history";

function Routines({
  routines,
  history,
  today,
  onToggleRoutineTask,
  onToggleRoutineComplete,
  onDeleteRoutine,
  onEditRoutine,
}) {
  const [category, setCategory] = useState("");
  // IDs of the routines whose steps are hidden. All start open.
  const [collapsedIds, setCollapsedIds] = useState([]);

  function toggleSteps(routineId) {
    setCollapsedIds(
      collapsedIds.includes(routineId)
        ? collapsedIds.filter((id) => id !== routineId)
        : [...collapsedIds, routineId],
    );
  }

  const shownRoutines = routines.filter(
    (routine) => !category || routine.category === category,
  );

  function formatSchedule(days) {
    if (!days || days.length === 0) {
      return "No schedule";
    }

    if (days.length === 7) {
      return "Every day";
    }

    // Filtering the week list keeps Monday-to-Sunday order,
    // whatever order the days were clicked in.
    return daysOfWeek
      .filter((day) => days.includes(day))
      .map((day) => day.slice(0, 3))
      .join(" · ");
  }

  return (
    <main className="routines-page">
      <section className="page-header">
        <div>
          <h1>Routines</h1>
          <p>Manage your routines and track your progress.</p>
        </div>
      </section>

      {routines.length > 0 && (
        <section className="filters">
          <CategorySelect
            aria-label="Filter by category"
            value={category}
            onChange={setCategory}
            emptyLabel="Any category"
          />
        </section>
      )}

      <section className="routines-list">
        {routines.length === 0 ? (
          <div className="empty-page">
            <h2>No routines yet</h2>
            <p>Create your first routine to get started.</p>
          </div>
        ) : shownRoutines.length === 0 ? (
          <div className="empty-page">
            <h2>No routines in this category</h2>

            <button className="edit-button" onClick={() => setCategory("")}>
              Show all
            </button>
          </div>
        ) : (
          shownRoutines.map((routine) => {
            const completedCount = routine.tasks.filter(
              (task) => task.completed,
            ).length;

            const isCompleted = routine.tasks.every((task) => task.completed);
            const streak = getStreak(routine, history, today);
            const isOpen = !collapsedIds.includes(routine.id);
            const progress = (completedCount / routine.tasks.length) * 100;

            return (
              <div
                className={`routine-page-card ${
                  isCompleted ? "completed" : ""
                }`}
                key={routine.id}
              >
                <div className="routine-page-header">
                  <div className="routine-page-title">
                    <button
                      className="task-checkbox"
                      onClick={() => onToggleRoutineComplete(routine.id)}
                    >
                      {isCompleted ? "✓" : ""}
                    </button>

                    <div className="routine-title-info">
                      <h2>{routine.name}</h2>

                      <div className="task-meta">
                        {routine.category && (
                          <span className="category-badge">
                            {routine.category}
                          </span>
                        )}

                        <span className="routine-schedule">
                          {formatSchedule(routine.days)}
                          {streak > 0 && (
                            <strong className="streak"> {streak}-day streak</strong>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="routine-page-actions">
                    <span className="routine-progress">
                      {completedCount} / {routine.tasks.length}
                    </span>

                    <button
                      className="edit-button icon-button"
                      onClick={() => onEditRoutine(routine)}
                      aria-label={`Edit ${routine.name}`}
                      title="Edit"
                    >
                      <EditIcon />
                    </button>

                    <button
                      className="delete-button icon-button"
                      onClick={() => onDeleteRoutine(routine.id)}
                      aria-label={`Delete ${routine.name}`}
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>

                    <button
                      className={`icon-button collapse-button ${
                        isOpen ? "open" : ""
                      }`}
                      onClick={() => toggleSteps(routine.id)}
                      aria-expanded={isOpen}
                      aria-label={`Steps in ${routine.name}`}
                      title={isOpen ? "Hide steps" : "Show steps"}
                    >
                      <ChevronIcon />
                    </button>
                  </div>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="routine-page-tasks" hidden={!isOpen}>
                  {routine.tasks.map((task) => (
                    <div
                      className={`routine-task ${
                        task.completed ? "completed" : ""
                      }`}
                      key={task.id}
                    >
                      <button
                        className="task-checkbox"
                        onClick={() => onToggleRoutineTask(routine.id, task.id)}
                      >
                        {task.completed ? "✓" : ""}
                      </button>

                      <span className="task-name">{task.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}

export default Routines;
