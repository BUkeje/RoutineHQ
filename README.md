# RoutineHQ

A small web app for keeping track of daily routines and one-off tasks, built with React and Vite. Everything is stored in your browser, so there's no account or server to set up.

## Features

- **Routines:** group several steps under one name, choose which days it repeats, and check off steps one at a time or all at once, track progress and collapse the steps. Editing a routine keeps its checkmarks.
- **Tasks:** add, edit, complete and delete individual to-dos.
- **Due dates and priorities:** give a task an optional due date and a Low, Medium or High priority. Unfinished tasks come first, ordered by due date (undated last) and then priority. Overdue tasks are highlighted.
- **Dashboard:** see today's scheduled routines, today's tasks (undated, due today or overdue), completion counts and overall progress.
- **Categories:** tag tasks and routines as Work, Health, School or Personal.
- **Search and filters:** search tasks by name and filter by status, priority or category. Routines can be filtered by category.
- **Undo delete:** bring back a deleted task or routine within 6 seconds.
- **Streaks:** see how many scheduled days in a row you've completed each routine.
- **History:** a monthly calendar shaded by how much you finished each day. It records from the day you start using this version.
- **Phone layout:** bottom navigation, larger tap targets and popups that slide up from the bottom.
- **Daily reset:** routine checkmarks clear when a new day starts, even if the app is still open. Tasks stay as you left them.

## Getting started

You need [Node.js](https://nodejs.org/) 20.19+ or 22.12+ to run the app, and 22.12+ to run the tests.

```bash
git clone https://github.com/BUkeje/RoutineHQ.git
cd RoutineHQ
npm install
npm run dev
```

Then open the URL printed in the terminal (usually http://localhost:5173).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Check the code with Oxlint |
| `npm test` | Run the unit tests with Vitest |

## Project structure

```
src/
├── main.jsx              # Entry point
├── App.jsx               # State, persistence, routing and create forms
├── components/
│   ├── CategorySelect.jsx
│   ├── Icons.jsx         # Edit, delete and expand icons
│   ├── Navbar.jsx
│   ├── UndoToast.jsx     # Undo message after deleting
│   └── TaskMeta.jsx      # Priority badge and due date
├── pages/
│   ├── Home.jsx          # Dashboard
│   ├── Routines.jsx
│   ├── Tasks.jsx
│   └── History.jsx       # Monthly calendar
├── utils/
│   ├── categories.js     # The list of categories
│   ├── dates.js          # Today's date and date formatting
│   ├── history.js        # Daily summaries and streaks
│   ├── tasks.js          # Task sorting and today's-tasks filter
│   └── *.test.js         # Unit tests
├── App.css               # App styles
└── index.css             # Global styles
```

## Built with

- React 19
- React Router 7
- Vite 8
- Oxlint
- Vitest

## Good to know

- Data is saved in `localStorage` under the `tasks`, `routines` and `history` keys. It doesn't sync between browsers or devices, and clearing site data erases it.
- A routine with no repeat days appears on the Routines page but not under "Today's Routines".
- The dashboard's progress and completion counts include all tasks and routines, including those not due or scheduled today.
- Tasks saved without a priority are treated as Medium.
- If you deploy to a static host, configure it to serve `index.html` for unknown paths so that `/routines`, `/tasks` and `/history` work on refresh.
