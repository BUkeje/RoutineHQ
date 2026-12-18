import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";
import Navbar from "./components/Navbar";
import CategorySelect from "./components/CategorySelect";
import UndoToast from "./components/UndoToast";
import Home from "./pages/Home";
import Routines from "./pages/Routines";
import Tasks from "./pages/Tasks";
import History from "./pages/History";
import { daysOfWeek, getTodayDate } from "./utils/dates";
import { buildDayRecord } from "./utils/history";

let lastId = 0;

// A unique number, even when called twice in the same millisecond.
function newId() {
  lastId = Math.max(Date.now(), lastId + 1);
  return lastId;
}

function newStep() {
  return { id: newId(), name: "", completed: false };
}

function App() {
  const [showNewMenu, setShowNewMenu] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showRoutineForm, setShowRoutineForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [today, setToday] = useState(getTodayDate);
  // The last deleted task or routine, kept while it can still be undone.
  const [deleted, setDeleted] = useState(null);

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("tasks");

    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  const [routines, setRoutines] = useState(() => {
    const savedRoutines = localStorage.getItem("routines");

    return savedRoutines ? JSON.parse(savedRoutines) : [];
  });

  // Notice a new day while the app stays open.
  useEffect(() => {
    function checkDate() {
      setToday(getTodayDate()); // React skips the re-render if unchanged
    }

    const timer = setInterval(checkDate, 60_000);
    // Background tabs can delay timers, so also check on return.
    document.addEventListener("visibilitychange", checkDate);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", checkDate);
    };
  }, []);

  useEffect(() => {
    setRoutines((currentRoutines) =>
      currentRoutines.map((routine) => {
        if (routine.lastActiveDate !== today) {
          return {
            ...routine,
            lastActiveDate: today,
            tasks: routine.tasks.map((task) => ({
              ...task,
              completed: false,
            })),
          };
        }

        return routine;
      }),
    );
  }, [today]);

  const [history, setHistory] = useState(() => {
    const savedHistory = localStorage.getItem("history");

    return savedHistory ? JSON.parse(savedHistory) : {};
  });

  // Keep today's summary in step with tasks and routines. Setting state during
  // render is safe here because it only happens when the summary has changed.
  const todayRecord = buildDayRecord(tasks, routines, today);

  if (JSON.stringify(history[today]) !== JSON.stringify(todayRecord)) {
    setHistory({ ...history, [today]: todayRecord });
  }

  useEffect(() => {
    localStorage.setItem("history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("routines", JSON.stringify(routines));
  }, [routines]);

  function openNewMenu() {
    setShowNewMenu(true);
  }

  function closeNewMenu() {
    setShowNewMenu(false);
  }

  function openTaskForm() {
    setShowNewMenu(false);
    setShowTaskForm(true);
  }

  function closeTaskForm() {
    setShowTaskForm(false);
  }

  function addTask(taskName, dueDate, priority, category) {
    const newTask = {
      id: Date.now(),
      name: taskName,
      completed: false,
      dueDate, // "YYYY-MM-DD", or "" for no due date
      priority, // "low" | "medium" | "high"
      category, // "" for none
    };

    setTasks([...tasks, newTask]);

    setShowTaskForm(false);
  }

  function updateTask(taskName, dueDate, priority, category) {
    setTasks(
      tasks.map((task) =>
        task.id === editingTask.id
          ? { ...task, name: taskName, dueDate, priority, category }
          : task,
      ),
    );

    setEditingTask(null);
  }

  // Removes an item and remembers where it was, so Undo can put it back.
  function deleteItem(type, list, setList, id) {
    const index = list.findIndex((item) => item.id === id);

    setDeleted({ type, item: list[index], index });
    setList(list.filter((item) => item.id !== id));
  }

  function deleteTask(taskId) {
    deleteItem("Task", tasks, setTasks, taskId);
  }

  function deleteRoutine(routineId) {
    deleteItem("Routine", routines, setRoutines, routineId);
  }

  function undoDelete() {
    const setList = deleted.type === "Task" ? setTasks : setRoutines;

    setList((list) => list.toSpliced(deleted.index, 0, deleted.item));
    setDeleted(null);
  }

  function toggleTask(taskId) {
    setTasks(
      tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
              completedOn: task.completed ? null : getTodayDate(),
            }
          : task,
      ),
    );
  }

  function toggleRoutineTask(routineId, taskId) {
    setRoutines(
      routines.map((routine) =>
        routine.id === routineId
          ? {
              ...routine,
              tasks: routine.tasks.map((task) =>
                task.id === taskId
                  ? {
                      ...task,
                      completed: !task.completed,
                    }
                  : task,
              ),
            }
          : routine,
      ),
    );
  }

  function toggleRoutineComplete(routineId) {
    setRoutines(
      routines.map((routine) => {
        if (routine.id !== routineId) {
          return routine;
        }

        const allCompleted = routine.tasks.every((task) => task.completed);

        return {
          ...routine,
          tasks: routine.tasks.map((task) => ({
            ...task,
            completed: !allCompleted,
          })),
        };
      }),
    );
  }

  function openRoutineForm() {
    setShowNewMenu(false);
    setShowRoutineForm(true);
  }

  function closeRoutineForm() {
    setShowRoutineForm(false);
  }

  function addRoutine(routineName, routineTasks, selectedDays, category) {
    const newRoutine = {
      id: Date.now(),
      name: routineName,
      days: selectedDays,
      category,
      lastActiveDate: getTodayDate(),
      tasks: routineTasks,
    };

    setRoutines([...routines, newRoutine]);
    setShowRoutineForm(false);
  }

  function updateRoutine(
    routineName,
    routineTasks,
    selectedDays,
    category,
  ) {
    setRoutines(
      routines.map((routine) => {
        if (routine.id !== editingRoutine.id) {
          return routine;
        }

        return {
          ...routine,
          name: routineName,
          days: selectedDays,
          category,
          // Take checkmarks from the saved routine, in case the daily
          // reset ran while the form was open.
          tasks: routineTasks.map((task) => ({
            ...task,
            completed:
              routine.tasks.find((saved) => saved.id === task.id)?.completed ??
              false,
          })),
        };
      }),
    );

    setEditingRoutine(null);
  }

  return (
    <>
      <BrowserRouter>
        <Navbar onNewClick={openNewMenu} />

        <Routes>
          <Route
            path="/"
            element={
              <Home
                tasks={tasks}
                routines={routines}
                history={history}
                today={today}
                onToggleTask={toggleTask}
                onDeleteTask={deleteTask}
              />
            }
          />
          <Route
            path="/routines"
            element={
              <Routines
                routines={routines}
                history={history}
                today={today}
                onToggleRoutineTask={toggleRoutineTask}
                onToggleRoutineComplete={toggleRoutineComplete}
                onDeleteRoutine={deleteRoutine}
                onEditRoutine={setEditingRoutine}
              />
            }
          />
          <Route
            path="/tasks"
            element={
              <Tasks
                tasks={tasks}
                onToggleTask={toggleTask}
                onDeleteTask={deleteTask}
                onEditTask={setEditingTask}
              />
            }
          />
          <Route
            path="/history"
            element={<History history={history} today={today} />}
          />
        </Routes>

        {deleted && (
          // A new key for each deletion restarts the countdown.
          <UndoToast
            key={deleted.item.id}
            message={`${deleted.type} "${deleted.item.name}" deleted`}
            onUndo={undoDelete}
            onDismiss={setDeleted}
          />
        )}

        {showNewMenu && (
          <div className="modal-overlay">
            <div className="new-modal">
              <h2>Create New</h2>
              <p>What would you like to create?</p>

              <div className="new-options">
                <button className="new-option" onClick={openRoutineForm}>
                  <strong>+ New Routine</strong>
                  <span>Create a repeatable set of tasks.</span>
                </button>

                <button className="new-option" onClick={openTaskForm}>
                  <strong>+ New Task</strong>
                  <span>Create an individual task.</span>
                </button>
              </div>

              <button className="cancel-button" onClick={closeNewMenu}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {showTaskForm && (
          <TaskForm onSave={addTask} onCancel={closeTaskForm} />
        )}

        {editingTask && (
          <TaskForm
            task={editingTask}
            onSave={updateTask}
            onCancel={() => setEditingTask(null)}
          />
        )}

        {showRoutineForm && (
          <RoutineForm onSave={addRoutine} onCancel={closeRoutineForm} />
        )}

        {editingRoutine && (
          <RoutineForm
            routine={editingRoutine}
            onSave={updateRoutine}
            onCancel={() => setEditingRoutine(null)}
          />
        )}
      </BrowserRouter>
    </>
  );
}

// Creates a new task, or edits one when a task is passed in.
function TaskForm({ task, onSave, onCancel }) {
  const [taskName, setTaskName] = useState(task?.name ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [priority, setPriority] = useState(task?.priority ?? "medium");
  const [category, setCategory] = useState(task?.category ?? "");

  function handleSubmit(event) {
    event.preventDefault();

    if (taskName.trim() === "") {
      return;
    }

    onSave(taskName.trim(), dueDate, priority, category);
  }

  return (
    <div className="modal-overlay">
      <div className="new-modal">
        <h2>{task ? "Edit Task" : "New Task"}</h2>
        <p>
          {task
            ? "Update the details of this task."
            : "Add something you need to get done."}
        </p>

        <form onSubmit={handleSubmit}>
          <label className="form-label">Task Name</label>

          <input
            className="task-input"
            type="text"
            placeholder="e.g. Work on RoutineHQ"
            value={taskName}
            onChange={(event) => setTaskName(event.target.value)}
            autoFocus
          />

          <label className="form-label" htmlFor="due-date">
            Due Date (optional)
          </label>

          <input
            id="due-date"
            className="task-input"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />

          <label className="form-label" htmlFor="priority">
            Priority
          </label>

          <select
            id="priority"
            className="task-input"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <label className="form-label" htmlFor="task-category">
            Category
          </label>

          <CategorySelect
            id="task-category"
            value={category}
            onChange={setCategory}
            emptyLabel="None"
          />

          <button className="create-task-button" type="submit">
            {task ? "Save Changes" : "Create Task"}
          </button>

          <button className="cancel-button" type="button" onClick={onCancel}>
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

// Creates a new routine, or edits one when a routine is passed in.
function RoutineForm({ routine, onSave, onCancel }) {
  const [routineName, setRoutineName] = useState(routine?.name ?? "");
  const [category, setCategory] = useState(routine?.category ?? "");
  const [routineTasks, setRoutineTasks] = useState(
    () => routine?.tasks ?? [newStep()],
  );

  const [selectedDays, setSelectedDays] = useState(routine?.days ?? []);
  const allDaysSelected = selectedDays.length === daysOfWeek.length;

  function toggleDay(day) {
    if (selectedDays.includes(day)) {
      setSelectedDays(
        selectedDays.filter((selectedDay) => selectedDay !== day),
      );
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  }

  function toggleAllDays() {
    if (allDaysSelected) {
      setSelectedDays([]);
    } else {
      setSelectedDays(daysOfWeek);
    }
  }

  function handleTaskChange(taskId, value) {
    setRoutineTasks(
      routineTasks.map((task) =>
        task.id === taskId ? { ...task, name: value } : task,
      ),
    );
  }

  function addTaskField() {
    setRoutineTasks([...routineTasks, newStep()]);
  }

  function removeTaskField(taskId) {
    setRoutineTasks(routineTasks.filter((task) => task.id !== taskId));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (routineName.trim() === "") {
      return;
    }

    const validTasks = routineTasks
      .filter((task) => task.name.trim() !== "")
      .map((task) => ({ ...task, name: task.name.trim() }));

    if (validTasks.length === 0) {
      return;
    }

    onSave(routineName.trim(), validTasks, selectedDays, category);
  }

  return (
    <div className="modal-overlay">
      <div className="new-modal">
        <h2>{routine ? "Edit Routine" : "New Routine"}</h2>
        <p>
          {routine
            ? "Update this routine and its tasks."
            : "Create a routine and add the tasks inside it."}
        </p>

        <form onSubmit={handleSubmit}>
          <label className="form-label">Routine Name</label>

          <input
            className="task-input"
            type="text"
            placeholder="e.g. Morning Routine"
            value={routineName}
            onChange={(event) => setRoutineName(event.target.value)}
            autoFocus
          />

          <label className="form-label" htmlFor="routine-category">
            Category
          </label>

          <CategorySelect
            id="routine-category"
            value={category}
            onChange={setCategory}
            emptyLabel="None"
          />

          <label className="form-label">Repeat On</label>

          <div className="repeat-days">
            <button
              type="button"
              className={`day-button all-days-button ${
                allDaysSelected ? "selected" : ""
              }`}
              onClick={toggleAllDays}
            >
              All
            </button>

            {daysOfWeek.map((day) => (
              <button
                key={day}
                type="button"
                className={`day-button ${
                  selectedDays.includes(day) ? "selected" : ""
                }`}
                onClick={() => toggleDay(day)}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>

          <label className="form-label">Routine Tasks</label>

          <div className="routine-task-list">
            {routineTasks.map((task, index) => (
              <div className="routine-task-input" key={task.id}>
                <input
                  className="task-input"
                  type="text"
                  placeholder={`Task ${index + 1}`}
                  value={task.name}
                  onChange={(event) =>
                    handleTaskChange(task.id, event.target.value)
                  }
                />

                {routineTasks.length > 1 && (
                  <button
                    className="remove-task-button"
                    type="button"
                    onClick={() => removeTaskField(task.id)}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            className="add-task-field-button"
            type="button"
            onClick={addTaskField}
          >
            + Add Task
          </button>

          <button className="create-task-button" type="submit">
            {routine ? "Save Changes" : "Create Routine"}
          </button>

          <button className="cancel-button" type="button" onClick={onCancel}>
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
