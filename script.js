const input = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");
const categorySelect = document.getElementById("categorySelect");
const categoryFilter = document.getElementById("categoryFilter");
const searchInput = document.getElementById("searchInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clearBtn");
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

    li.appendChild(handle);
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(editBtn);
    li.appendChild(removeBtn);
    list.appendChild(li);
  });

  const remaining = tasks.filter((task) => !task.done).length;
  counter.textContent = `${remaining} tâche(s) restante(s)`;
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

categoryFilter.addEventListener("change", () => {
  currentCategory = categoryFilter.value;
  render();
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLowerCase();
  render();
});

document.querySelector('.filterBtn[data-filter="all"]').classList.add("active");
render();
