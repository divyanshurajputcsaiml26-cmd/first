const form = document.querySelector("#task-form");
const nameInput = document.querySelector("#task-name");
const priorityInput = document.querySelector("#task-priority");
const dateInput = document.querySelector("#task-date");
const list = document.querySelector("#task-list");
const emptyMessage = document.querySelector("#empty-message");
const filterButtons = document.querySelectorAll(".filter");

const STORAGE_KEY = "my-todo-list-tasks";
let tasks = loadTasks();
let currentFilter = "all";

renderTasks();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  if (!name) return;

  tasks.push({
    id: createId(),
    name,
    priority: priorityInput.value,
    dueDate: dateInput.value,
    completed: false
  });

  saveAndRender();
  form.reset();
  nameInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((item) => {
      item.classList.toggle("active", item === button);
    });

    renderTasks();
  });
});

list.addEventListener("change", (event) => {
  if (!event.target.matches("[data-task-checkbox]")) return;

  const task = tasks.find(
    (item) => item.id === event.target.dataset.taskCheckbox
  );

  if (task) {
    task.completed = event.target.checked;
  }

  saveAndRender();
});

list.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-task]");
  if (!deleteButton) return;

  tasks = tasks.filter(
    (task) => task.id !== deleteButton.dataset.deleteTask
  );

  saveAndRender();
});

function renderTasks() {
  list.replaceChildren();

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  for (const task of visibleTasks) {
    const item = document.createElement("li");
    item.className = `task${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.dataset.taskCheckbox = task.id;
    checkbox.setAttribute("aria-label", `Complete ${task.name}`);

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.name;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const dueText = task.dueDate
      ? `Due: ${formatDate(task.dueDate)}`
      : "No due date";

    meta.innerHTML = `
      <span class="priority ${task.priority}">${task.priority} priority</span>
      · ${dueText}
    `;

    info.append(title, meta);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.deleteTask = task.id;
    deleteButton.setAttribute("aria-label", `Delete ${task.name}`);
    deleteButton.textContent = "Delete";

    item.append(checkbox, info, deleteButton);
    list.append(item);
  }

  emptyMessage.hidden = visibleTasks.length > 0;
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  renderTasks();
}

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}