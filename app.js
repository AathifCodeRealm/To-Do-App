const TASKS_KEY = "todo-app-tasks-v1";
const THEME_KEY = "todo-app-theme-v1";

const state = {
  tasks: [],
  search: "",
  sortBy: "created"
};

const els = {
  taskInput: document.getElementById("taskInput"),
  dueDate: document.getElementById("dueDate"),
  priority: document.getElementById("priority"),
  category: document.getElementById("category"),
  addBtn: document.getElementById("addBtn"),
  searchInput: document.getElementById("searchInput"),
  sortBy: document.getElementById("sortBy"),
  taskList: document.getElementById("taskList"),
  emptyState: document.getElementById("emptyState"),
  progressText: document.getElementById("progressText"),
  progressFill: document.getElementById("progressFill"),
  themeToggle: document.getElementById("themeToggle")
};

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(state.tasks));
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(TASKS_KEY);
    state.tasks = saved ? JSON.parse(saved) : [];
  } catch {
    state.tasks = [];
  }
}

function saveTheme(isDark) {
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
}

function loadTheme() {
  const theme = localStorage.getItem(THEME_KEY);
  document.body.classList.toggle("dark", theme === "dark");
  syncThemeButton();
}

function syncThemeButton() {
  const dark = document.body.classList.contains("dark");
  const icon = els.themeToggle.querySelector(".theme-icon");
  const text = els.themeToggle.querySelector(".theme-text");
  icon.textContent = dark ? "☀" : "🌙";
  text.textContent = dark ? "Light mode" : "Dark mode";
}

function addTask() {
  const text = els.taskInput.value.trim();
  if (!text) {
    els.taskInput.focus();
    return;
  }

  const task = {
    id: uid(),
    text,
    dueDate: els.dueDate.value || "",
    priority: els.priority.value,
    category: els.category.value,
    completed: false,
    createdAt: Date.now()
  };

  state.tasks.push(task);
  saveTasks();
  els.taskInput.value = "";
  els.dueDate.value = "";
  render();
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) {
    return false;
  }

  const due = new Date(`${task.dueDate}T23:59:59`);
  return due.getTime() < Date.now();
}

function priorityWeight(priority) {
  const map = { high: 3, medium: 2, low: 1 };
  return map[priority] || 0;
}

function getVisibleTasks() {
  const term = state.search.trim().toLowerCase();

  let list = state.tasks.filter((task) => {
    if (!term) {
      return true;
    }
    return (
      task.text.toLowerCase().includes(term) ||
      task.category.toLowerCase().includes(term) ||
      task.priority.toLowerCase().includes(term)
    );
  });

  list = list.slice().sort((a, b) => {
    if (state.sortBy === "priority") {
      return priorityWeight(b.priority) - priorityWeight(a.priority) || b.createdAt - a.createdAt;
    }

    if (state.sortBy === "dueSoon") {
      const ad = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      const bd = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      return ad - bd || b.createdAt - a.createdAt;
    }

    if (state.sortBy === "dueLate") {
      const ad = a.dueDate ? new Date(a.dueDate).getTime() : 0;
      const bd = b.dueDate ? new Date(b.dueDate).getTime() : 0;
      return bd - ad || b.createdAt - a.createdAt;
    }

    return b.createdAt - a.createdAt;
  });

  return list;
}

function updateProgress() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((task) => task.completed).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  els.progressText.textContent = `${completed}/${total} tasks completed`;
  els.progressFill.style.width = `${percent}%`;
  els.progressFill.parentElement.setAttribute("aria-valuenow", `${percent}`);
}

function deleteTask(id) {
  const ok = window.confirm("Delete this task?");
  if (!ok) {
    return;
  }
  state.tasks = state.tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

function removeWithAnimation(item, onDone) {
  item.classList.add("removing");
  item.addEventListener("animationend", onDone, { once: true });
}

function clearCompleted() {
  const hasCompleted = state.tasks.some((task) => task.completed);
  if (!hasCompleted) {
    return;
  }

  const ok = window.confirm("Clear all completed tasks?");
  if (!ok) {
    return;
  }

  state.tasks = state.tasks.filter((task) => !task.completed);
  saveTasks();
  render();
}

function setTaskComplete(id) {
  state.tasks = state.tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function editTaskText(id, nextText) {
  const text = nextText.trim();
  if (!text) {
    return;
  }

  state.tasks = state.tasks.map((task) => (task.id === id ? { ...task, text } : task));
  saveTasks();
  render();
}

function formatDate(dateStr) {
  if (!dateStr) {
    return "No due date";
  }

  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function createIcon(kind) {
  if (kind === "check") {
    return '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4"><path d="M5 13l4 4L19 7"/></svg>';
  }
  if (kind === "trash") {
    return '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M7 7l1 13h8l1-13"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 20l4-1 10-10-3-3L5 16l-1 4z"/><path d="M13 5l3 3"/></svg>';
}

function render() {
  const visibleTasks = getVisibleTasks();
  els.taskList.innerHTML = "";

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;

    const overdue = isOverdue(task);

    li.innerHTML = `
      <button class="check-btn ${task.completed ? "completed" : ""}" type="button" aria-label="Toggle complete">${createIcon("check")}</button>
      <div class="task-main">
        <p class="task-title" title="Click to edit">${escapeHtml(task.text)}</p>
        <div class="task-meta">
          <span class="meta-pill priority-${task.priority}">${task.priority.toUpperCase()}</span>
          <span class="meta-pill">${escapeHtml(task.category)}</span>
          <span class="meta-pill ${overdue ? "overdue" : ""}">${overdue ? "Overdue" : formatDate(task.dueDate)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn edit-btn" type="button" aria-label="Edit task">${createIcon("edit")}</button>
        <button class="icon-btn delete-btn" type="button" aria-label="Delete task">${createIcon("trash")}</button>
      </div>
    `;

    const checkBtn = li.querySelector(".check-btn");
    const editBtn = li.querySelector(".edit-btn");
    const deleteBtn = li.querySelector(".delete-btn");
    const title = li.querySelector(".task-title");

    checkBtn.addEventListener("click", () => setTaskComplete(task.id));
    editBtn.addEventListener("click", () => startEdit(task, li));
    title.addEventListener("click", () => startEdit(task, li));
    deleteBtn.addEventListener("click", () => {
      removeWithAnimation(li, () => deleteTask(task.id));
    });

    els.taskList.appendChild(li);
  });

  els.emptyState.style.display = visibleTasks.length ? "none" : "block";
  updateProgress();
}

function startEdit(task, taskElement) {
  const title = taskElement.querySelector(".task-title");
  if (!title) {
    return;
  }

  const input = document.createElement("input");
  input.type = "text";
  input.className = "edit-input";
  input.maxLength = 120;
  input.value = task.text;

  title.replaceWith(input);
  input.focus();
  input.select();

  const commit = () => editTaskText(task.id, input.value);
  const cancel = () => render();

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      commit();
    }
    if (event.key === "Escape") {
      cancel();
    }
  });

  input.addEventListener("blur", commit, { once: true });
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initEvents() {
  els.addBtn.addEventListener("click", addTask);

  els.taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      addTask();
    }
  });

  els.searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    render();
  });

  els.sortBy.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    render();
  });

  els.themeToggle.addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark");
    saveTheme(dark);
    syncThemeButton();
  });

  const clearBtn = document.getElementById("clearCompletedBtn");
  clearBtn.addEventListener("click", clearCompleted);
}

function init() {
  loadTasks();
  loadTheme();
  initEvents();
  render();
}

init();
