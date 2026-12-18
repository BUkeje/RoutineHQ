import { useState } from "react";

import { daysOfWeek, formatDate } from "../utils/dates";
import { getLevel } from "../utils/history";

function History({ history, today }) {
  const [currentYear, currentMonth] = today.split("-").map(Number);

  // How many months back from the current one is being shown.
  const [monthsBack, setMonthsBack] = useState(0);

  const firstDay = new Date(currentYear, currentMonth - 1 - monthsBack, 1);
  const year = firstDay.getFullYear();
  const month = firstDay.getMonth();
  const dayCount = new Date(year, month + 1, 0).getDate();
  // getDay() starts weeks on Sunday; this calendar starts on Monday.
  const blanks = (firstDay.getDay() + 6) % 7;

  const title = firstDay.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const dates = Array.from({ length: dayCount }, (_, index) =>
    new Date(year, month, index + 1).toLocaleDateString("en-CA"),
  );

  return (
    <main>
      <section className="page-header">
        <div>
          <h1>History</h1>
          <p>Brighter green means you finished more that day.</p>
        </div>
      </section>

      <section className="calendar">
        <div className="calendar-header">
          <button
            className="calendar-nav"
            onClick={() => setMonthsBack(monthsBack + 1)}
            aria-label="Previous month"
          >
            ‹
          </button>

          <h2>{title}</h2>

          <button
            className="calendar-nav"
            onClick={() => setMonthsBack(monthsBack - 1)}
            disabled={monthsBack === 0}
            aria-label="Next month"
          >
            ›
          </button>
        </div>

        <div className="calendar-grid">
          {daysOfWeek.map((day) => (
            <span className="calendar-weekday" key={day}>
              {day.slice(0, 3)}
            </span>
          ))}

          {Array.from({ length: blanks }, (_, index) => (
            <span key={`blank-${index}`} />
          ))}

          {dates.map((date) => {
            const record = history[date];
            const summary = record?.total
              ? `${record.done} of ${record.total} done`
              : "nothing recorded";

            return (
              <div
                className={`calendar-day level-${getLevel(record)} ${
                  date === today ? "today" : ""
                }`}
                key={date}
                title={`${formatDate(date)}: ${summary}`}
              >
                <span>{Number(date.slice(-2))}</span>

                {record?.total > 0 && (
                  <small>
                    {record.done}/{record.total}
                  </small>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default History;
