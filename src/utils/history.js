import { addDays, getWeekday } from "./dates";

// A summary of one day. It is saved because checkmarks reset each morning.
export function buildDayRecord(tasks, routines, date) {
  const weekday = getWeekday(date);
  let done = 0;
  let total = 0;
  const completedRoutines = [];

  for (const routine of routines) {
    // Checkmarks left over from an earlier day don't count for this one.
    const isCurrent = routine.lastActiveDate === date;
    const finished = isCurrent
      ? routine.tasks.filter((task) => task.completed).length
      : 0;

    if (finished > 0 && finished === routine.tasks.length) {
      completedRoutines.push(routine.id);
    }

    if (routine.days?.includes(weekday)) {
      done += finished;
      total += routine.tasks.length;
    }
  }

  for (const task of tasks) {
    if (task.completed && task.completedOn === date) {
      done += 1;
      total += 1;
    } else if (!task.completed && task.dueDate && task.dueDate <= date) {
      total += 1;
    }
  }

  return { done, total, completedRoutines };
}

// Scheduled days in a row, counting back from today, that were completed.
export function getStreak(routine, history, today) {
  const firstDate = Object.keys(history).sort()[0];
  let streak = 0;

  for (let date = today; firstDate && date >= firstDate; date = addDays(date, -1)) {
    if (!routine.days?.includes(getWeekday(date))) {
      continue;
    }

    if (history[date]?.completedRoutines.includes(routine.id)) {
      streak += 1;
    } else if (date !== today) {
      break; // Today isn't over, so it can't break a streak yet.
    }
  }

  return streak;
}

// 0 (nothing done) to 4 (everything done), used to shade the calendar.
export function getLevel(record) {
  if (!record || record.done === 0) {
    return 0;
  }

  if (record.done === record.total) {
    return 4;
  }

  return Math.ceil((record.done / record.total) * 3);
}
