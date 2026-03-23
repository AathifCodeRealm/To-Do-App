# Task Radar - To-Do App

A modern, browser-based task manager built with plain HTML, CSS, and JavaScript.

This project focuses on practical productivity features while staying framework-free:
- Full CRUD task workflow (create, update, complete, delete)
- Local data persistence with localStorage
- Rich UX details (dark mode, animations, empty states, icons)
- Smart planning tools (due dates, overdue detection, priorities, categories, sorting, search)
- Progress tracking and bulk completion cleanup

## Table of Contents
- [Project Overview](#project-overview)
- [Feature Set](#feature-set)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Task Data Model](#task-data-model)
- [Persistence Strategy](#persistence-strategy)
- [User Flows](#user-flows)
- [Sorting and Filtering Logic](#sorting-and-filtering-logic)
- [Overdue Detection Rules](#overdue-detection-rules)
- [Theming and Styling System](#theming-and-styling-system)
- [Accessibility and UX Notes](#accessibility-and-ux-notes)
- [Run Locally](#run-locally)
- [Customization Guide](#customization-guide)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

## Project Overview
Task Radar is designed as a self-contained front-end application.

There is no backend and no build process. Every feature runs directly in the browser.

The app is intentionally simple to deploy (drop files into any static host) but still includes real-world behavior you would expect in a productivity app:
- persistent state
- edit-in-place interactions
- confirmation handling for destructive actions
- clear visual hierarchy for priority and deadline pressure

## Feature Set

### Core Features
- Add tasks with text, due date, priority, and category
- Display all tasks in a structured list
- Delete tasks individually
- Toggle task completion state

### Data Persistence
- Save task list in browser localStorage
- Restore tasks automatically on page reload
- Persist completion state, due date, priority, and category

### UI and UX Enhancements
- Dark mode toggle with saved preference
- Add/remove animations for visual continuity
- Completed task styling with strike-through
- Empty state message when no visible tasks exist
- SVG icon buttons for check, edit, and delete actions

### Smart Planning Features
- Due date per task
- Overdue highlighting (red emphasis when due date passed and task not completed)
- Priority levels (High, Medium, Low)
- Multiple sort modes:
  - Newest first
  - Priority
  - Due date (soonest)
  - Due date (latest)
- Search bar that filters by task text, category, and priority

### Power Features
- Inline edit task text (click title or edit button)
- Categories: Work, Study, Personal
- Progress bar with completed/total metrics
- Clear all completed tasks action
- Confirmation prompts before delete and bulk clear

## Tech Stack
- HTML5 for semantic UI layout
- CSS3 for responsive styling, variables, animations, and theming
- Vanilla JavaScript for state management, rendering, and persistence
- Browser localStorage API for client-side data persistence

No dependencies are required.

## Project Structure

- index.html: Main application markup and control sections
- styles.css: Visual design system, responsive layout, theme variables, animations
- app.js: Application state, event handling, rendering, persistence, and logic
- README.md: Project documentation

## How It Works
The app follows a straightforward state-driven rendering model:

1. Initialize app
- Load tasks from localStorage
- Load theme from localStorage
- Attach all event listeners
- Render the task list and progress state

2. Mutate state through user actions
- Add task
- Toggle completion
- Edit task text
- Delete task
- Clear completed tasks
- Change sort mode
- Enter search text

3. Persist and re-render
- Any state-changing action writes updated tasks to localStorage
- UI is re-rendered from current state to keep interface and data in sync

## Task Data Model
Each task is represented as a plain object:

```js
{
  id: "1700000000000-a1b2c3",
  text: "Prepare exam notes",
  dueDate: "2026-03-29",
  priority: "high",      // high | medium | low
  category: "Study",     // Work | Study | Personal
  completed: false,
  createdAt: 1700000000000
}
```

Field meaning:
- id: unique string generated from timestamp + random segment
- text: task title/content shown in list
- dueDate: date string from date input in YYYY-MM-DD format
- priority: ordering and color cue signal
- category: grouping metadata and search dimension
- completed: completion state and progress metric source
- createdAt: primary fallback sort key

## Persistence Strategy
Two localStorage keys are used:

- todo-app-tasks-v1
  - Stores JSON-serialized array of tasks
- todo-app-theme-v1
  - Stores one of: dark or light

Persistence behavior:
- Every data mutation writes immediately to localStorage
- On initialization, parsing is wrapped with try/catch for resilience
- If stored data is invalid/corrupted, app falls back to an empty array

## User Flows

### Add Task Flow
1. Enter task text
2. Optionally select due date, priority, category
3. Click Add Task or press Enter in text input
4. Task is appended to state, persisted, and rendered

### Complete Task Flow
1. Click circular check button
2. completed state toggles
3. Task style updates and progress bar recalculates

### Edit Task Flow
1. Click task title or edit icon
2. Title turns into inline input field
3. Press Enter or blur to commit
4. Press Escape to cancel and restore

### Delete Task Flow
1. Click delete icon
2. Remove animation plays
3. Confirmation dialog appears
4. If confirmed, task is removed from state and storage

### Clear Completed Flow
1. Click Clear all completed
2. Confirmation dialog appears
3. Completed tasks are removed in bulk

## Sorting and Filtering Logic
Filtering and sorting occur on derived task lists rather than mutating source order permanently.

Search behavior:
- Case-insensitive matching
- Matches against text, category, and priority

Sort behavior:
- created: newest first by createdAt
- priority: high > medium > low, then newest fallback
- dueSoon: earliest due first, tasks without due date pushed to end
- dueLate: latest due first, tasks without due date treated as oldest

## Overdue Detection Rules
A task is marked overdue only if:
- it has a due date
- it is not completed
- current date/time is past due date at 23:59:59

This keeps due-day tasks from showing overdue before the day ends.

## Theming and Styling System
Theme architecture uses CSS custom properties:
- :root contains light theme values
- body.dark overrides for dark theme

Benefits:
- easy theming without duplicating selectors
- consistent color behavior across all components

Visual design details:
- layered gradient background with ambient shapes
- glass-like card containers
- smooth transitions for theme changes
- entry/exit motion for task items
- responsive layout optimized for desktop and mobile

## Accessibility and UX Notes
- Semantic labels are provided for form controls
- Progress component includes ARIA progressbar attributes
- Button controls include descriptive aria-label text
- Focus states are visible for keyboard users
- Empty state message avoids blank-screen confusion

## Run Locally
Option 1: Open directly
1. Open index.html in any modern browser

Option 2: Run from local server (recommended)
1. Place project in your web root (already done in XAMPP htdocs)
2. Start Apache
3. Open in browser using your local host URL, for example:
   - http://localhost/To-Do-App/

## Customization Guide

### Add New Category Options
Edit category select options in index.html.

### Change Priority Rules
Update priorityWeight mapping in app.js.

### Expand Search Scope
Modify getVisibleTasks to include additional fields.

### Change Storage Keys
Update TASKS_KEY and THEME_KEY constants in app.js.

### Adjust Animation Timing
Tune slideIn and slideOut keyframes in styles.css.

## Known Limitations
- No multi-device sync (local browser storage only)
- No user accounts
- No recurring tasks
- No drag-and-drop ordering
- Browser storage can be cleared by user or privacy tools

## Future Improvements
- Add category chips and completion status filters
- Add recurring due date patterns
- Add drag-and-drop custom ordering with persistence
- Add import/export JSON backup
- Add keyboard shortcuts and command palette actions
- Add unit tests for sort/filter/date logic

---

If you want, a second documentation pass can add:
- architecture diagrams
- contributor guide
- release notes and changelog format
- coding standards and commit conventions
