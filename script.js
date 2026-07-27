const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clearBtn");
const filterBtns = document.querySelectorAll(".filterBtn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function matchesFilter(task) {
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

  tasks.push({ text, done: false });
  save();
  render();

  input.value = "";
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

document.querySelector('.filterBtn[data-filter="all"]').classList.add("active");
render();
