const input = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const list = document.getElementById("task-list");
const remainingCount = document.getElementById("remaining-count");
const filterBtns = document.querySelectorAll(".filters button");
const themeBtn = document.getElementById("theme-toggle");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentFilter = "all";

function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function updateCount() {
  remainingCount.textContent = todos.filter(t => !t.completed).length;
}

function render() {
  list.innerHTML = "";
  todos
    .filter(todo => {
      if (currentFilter === "active") return !todo.completed;
      if (currentFilter === "completed") return todo.completed;
      return true;
    })
    .forEach(todo => {
      const li = document.createElement("li");
      li.draggable = true;
      li.dataset.id = todo.id;

      li.innerHTML = `
        <span class="task ${todo.completed ? "completed" : ""}">${todo.text}</span>
        <div>
          <button class="delete-btn">Delete</button>
        </div>
      `;

      list.appendChild(li);
    });

  updateCount();
  save();
}

// ADD TASK
addBtn.addEventListener("click", () => {
  const text = input.value.trim();
  if (!text) return;

  todos.push({ id: Date.now(), text, completed: false });
  input.value = "";

  render();
});

// COMPLETE / DELETE / EDIT
list.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.classList.contains("task")) {
    todos = todos.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
  }

  if (e.target.classList.contains("delete-btn")) {
    todos = todos.filter(t => t.id !== id);
  }

  render();
});

// FILTER BUTTONS
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// DARK MODE
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// DRAG & DROP SORTING
let dragged;
list.addEventListener("dragstart", (e) => {
  dragged = e.target;
});
list.addEventListener("dragover", (e) => {
  e.preventDefault();
  const target = e.target.closest("li");
  if (target && target !== dragged) {
    list.insertBefore(dragged, target);
  }
});
list.addEventListener("drop", () => {
  const order = [...list.children].map(li => Number(li.dataset.id));
  todos.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  save();
});

render();
