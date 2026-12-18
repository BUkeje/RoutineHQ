// Today's date in the user's time zone, as "YYYY-MM-DD".
export function getTodayDate() {
  return new Date().toLocaleDateString("en-CA");
}

// Turns "YYYY-MM-DD" into a label such as "Dec 18".
export function formatDate(dateString) {
  // Passing the parts separately keeps the date in local time.
  // new Date("YYYY-MM-DD") would read it as UTC and could show the day before.
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: year === new Date().getFullYear() ? undefined : "numeric",
  });
}

export const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function parseDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day);
}

export function getWeekday(dateString) {
  return parseDate(dateString).toLocaleDateString("en-US", { weekday: "long" });
}

export function addDays(dateString, amount) {
  const date = parseDate(dateString);
  date.setDate(date.getDate() + amount);

  return date.toLocaleDateString("en-CA");
}
