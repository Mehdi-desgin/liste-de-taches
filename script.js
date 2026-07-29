const input = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");
const categorySelect = document.getElementById("categorySelect");
const categoryFilter = document.getElementById("categoryFilter");
const searchInput = document.getElementById("searchInput");
const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clearBtn");
const stats = document.getElementById("stats");
const filterBtns = document.querySelectorAll(".filterBtn");

const categoryLabels = { travail: "Travail", perso: "Perso", courses: "Courses" };

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let currentCategory = "all";
let searchTerm = "";
let draggedIndex = null;

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function matchesFilter(task) {
  if (currentCategory !== "all" && task.category !== currentCategory) return false;
  if (searchTerm && !task.text.toLowerCase().includes(searchTerm)) return false;
  if (currentFilter === "active") return !task.done;
  if (currentFilter === "done") return task.done;
  return true;
}

function render() {
  list.innerHTML = "";

  tasks.forEach((task, index) => {
    if (!matchesFilter(task)) return;

    if (!task.subtasks) task.subtasks = [];

    const li = document.createElement("li");
    if (task.done) li.classList.add("done");
    li.classList.add(`priority-${task.priority}`);
    li.draggable = true;

    li.addEventListener("dragstart", () => {
      draggedIndex = index;
      li.classList.add("dragging");
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });

    li.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    li.addEventListener("drop", (e) => {
      e.preventDefault();
      if (draggedIndex === null || draggedIndex === index) return;
      const [moved] = tasks.splice(draggedIndex, 1);
      tasks.splice(index, 0, moved);
      draggedIndex = null;
      save();
      render();
    });

    const taskRow = document.createElement("div");
    taskRow.className = "taskRow";

    const handle = document.createElement("span");
    handle.className = "dragHandle";
    handle.textContent = "☰";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      tasks[index].done = checkbox.checked;
      save();
      render();
    });

    const span = document.createElement("span");
    span.textContent = task.text;

    if (task.dueDate) {
      const dateTag = document.createElement("span");
      dateTag.className = "dueDate";
      dateTag.textContent = task.dueDate;
      if (!task.done && task.dueDate < new Date().toISOString().slice(0, 10)) {
        dateTag.classList.add("overdue");
      }
      span.appendChild(dateTag);
    }

    if (task.category) {
      const categoryTag = document.createElement("span");
      categoryTag.className = "categoryTag";
      categoryTag.textContent = categoryLabels[task.category] || task.category;
      span.appendChild(categoryTag);
    }

    const editBtn = document.createElement("button");
    editBtn.textContent = "Modifier";
    editBtn.addEventListener("click", () => {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "editInput";
      editInput.value = tasks[index].text;

      function finishEdit() {
        const newText = editInput.value.trim();
        if (newText !== "") {
          tasks[index].text = newText;
          save();
        }
        render();
      }

      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") finishEdit();
      });
      editInput.addEventListener("blur", finishEdit);

      li.replaceChild(editInput, span);
      editInput.focus();
    });

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Supprimer";
    removeBtn.addEventListener("click", () => {
      tasks.splice(index, 1);
      save();
      render();
    });

    const addSubtaskBtn = document.createElement("button");
    addSubtaskBtn.textContent = "+ Sous-tâche";
    addSubtaskBtn.addEventListener("click", () => {
      const subInput = document.createElement("input");
      subInput.type = "text";
      subInput.placeholder = "Nouvelle sous-tâche...";

      function addSubtask() {
        const subText = subInput.value.trim();
        if (subText === "") return;
        tasks[index].subtasks.push({ text: subText, done: false });
        save();
        render();
      }

      subInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addSubtask();
      });

      addSubtaskRow.replaceChildren(subInput);
      subInput.focus();
    });

    taskRow.appendChild(handle);
    taskRow.appendChild(checkbox);
    taskRow.appendChild(span);
    taskRow.appendChild(editBtn);
    taskRow.appendChild(addSubtaskBtn);
    taskRow.appendChild(removeBtn);
    li.appendChild(taskRow);

    if (task.subtasks.length > 0) {
      const subtaskList = document.createElement("ul");
      subtaskList.className = "subtasks";

      task.subtasks.forEach((subtask, subIndex) => {
        const subLi = document.createElement("li");
        subLi.className = "subtaskRow";
        if (subtask.done) subLi.classList.add("done");

        const subCheckbox = document.createElement("input");
        subCheckbox.type = "checkbox";
        subCheckbox.checked = subtask.done;
        subCheckbox.addEventListener("change", () => {
          tasks[index].subtasks[subIndex].done = subCheckbox.checked;
          save();
          render();
        });

        const subSpan = document.createElement("span");
        subSpan.textContent = subtask.text;

        const subRemoveBtn = document.createElement("button");
        subRemoveBtn.textContent = "Supprimer";
        subRemoveBtn.addEventListener("click", () => {
          tasks[index].subtasks.splice(subIndex, 1);
          save();
          render();
        });

        subLi.appendChild(subCheckbox);
        subLi.appendChild(subSpan);
        subLi.appendChild(subRemoveBtn);
        subtaskList.appendChild(subLi);
      });

      li.appendChild(subtaskList);
    }

    const addSubtaskRow = document.createElement("div");
    addSubtaskRow.className = "addSubtaskRow";
    li.appendChild(addSubtaskRow);

    list.appendChild(li);
  });

  const remaining = tasks.filter((task) => !task.done).length;
  counter.textContent = `${remaining} tâche(s) restante(s)`;

  renderStats();
}

function renderStats() {
  if (tasks.length === 0) {
    stats.innerHTML = "";
    return;
  }

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const completionRate = Math.round((doneCount / total) * 100);

  const priorityLabels = { high: "Haute", medium: "Moyenne", low: "Basse" };
  const priorityCounts = { high: 0, medium: 0, low: 0 };
  const categoryCounts = { travail: 0, perso: 0, courses: 0 };

  tasks.forEach((task) => {
    if (priorityCounts[task.priority] !== undefined) priorityCounts[task.priority]++;
    if (categoryCounts[task.category] !== undefined) categoryCounts[task.category]++;
  });

  let html = `<h3>Statistiques</h3>`;
  html += `<div class="statLine"><span>Complétion</span><span>${doneCount}/${total} (${completionRate}%)</span></div>`;

  html += `<h3>Par priorité</h3>`;
  for (const key in priorityLabels) {
    html += `<div class="statLine"><span>${priorityLabels[key]}</span><span>${priorityCounts[key]}</span></div>`;
  }

  html += `<h3>Par catégorie</h3>`;
  for (const key in categoryLabels) {
    html += `<div class="statLine"><span>${categoryLabels[key]}</span><span>${categoryCounts[key]}</span></div>`;
  }

  stats.innerHTML = html;
}

function addTask() {
  const text = input.value.trim();
  if (text === "") return;

  tasks.push({
    text,
    done: false,
    priority: prioritySelect.value,
    dueDate: dueDateInput.value || null,
    category: categorySelect.value,
  });
  save();
  render();

  input.value = "";
  dueDateInput.value = "";
  input.focus();
}

clearBtn.addEventListener("click", () => {
  if (tasks.length === 0) return;
  if (!confirm("Effacer toutes les tâches ?")) return;
  tasks = [];
  save();
  render();
});

addBtn.addEventListener("click", addTask);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    render();
  });
});

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "☀️ Mode clair" : "🌙 Mode sombre";
}

const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const newTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", newTheme);
  applyTheme(newTheme);
});

categoryFilter.addEventListener("change", () => {
  currentCategory = categoryFilter.value;
  render();
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLowerCase();
  render();
});

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "taches.json";
  a.click();
  URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => {
  importFile.click();
});

importFile.addEventListener("change", () => {
  const file = importFile.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported)) throw new Error("Format invalide");
      if (!confirm(`Importer ${imported.length} tâche(s) ? Cela remplacera la liste actuelle.`)) return;
      tasks = imported;
      save();
      render();
    } catch (err) {
      alert("Fichier invalide, impossible d'importer ces tâches.");
    }
  });
  reader.readAsText(file);
  importFile.value = "";
});

document.querySelector('.filterBtn[data-filter="all"]').classList.add("active");
render();
