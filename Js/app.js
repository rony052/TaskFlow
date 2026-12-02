
// ======================================
// TASKFLOW - GESTION DE TAREAS Y LOGIN
// ======================================

// CREDENCIALES DE PRUEBA
const VALID_EMAIL = "admin@taskflow.com";
const VALID_PASSWORD = "TaskFlow123";

// ======================================
// ELEMENTOS DEL LOGIN
// ======================================

const loginSection = document.getElementById("loginSection");
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");
const logoutButton = document.getElementById("logoutButton");
const appContainer = document.getElementById("appContainer");

// Iniciar sesión
loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (email === VALID_EMAIL && password === VALID_PASSWORD) {

        loginSection.hidden = true;
        appContainer.hidden = false;
        loginError.hidden = true;

        loginForm.reset();

        renderTasks();

    } else {

        loginError.hidden = false;
    }
});

// Cerrar sesión
logoutButton.addEventListener("click", function() {

    appContainer.hidden = true;
    loginSection.hidden = false;

    loginForm.reset();
    loginError.hidden = true;
});

// ======================================
// ELEMENTOS DE GESTION DE TAREAS
// ======================================

const taskForm = document.getElementById("taskForm");
const taskId = document.getElementById("taskId");
const taskName = document.getElementById("taskName");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const formTitle = document.getElementById("formTitle");

// Obtener tareas guardadas
let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];

// Guardar tareas
function saveTasks() {
    localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

// Mostrar tareas
function renderTasks(filter = "") {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task =>
        task.name.toLowerCase().includes(filter.toLowerCase())
    );

    if (filteredTasks.length === 0) {
        taskList.innerHTML = "<p id='emptyMessage'>No hay tareas registradas.</p>";
    }

    filteredTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        card.innerHTML = `
            <h3>${escapeHTML(task.name)}</h3>
            <p>${escapeHTML(task.description)}</p>
            <p><strong>Fecha:</strong> ${escapeHTML(task.date)}</p>
            <p><strong>Prioridad:</strong> ${escapeHTML(task.priority)}</p>
            <p><strong>Estado:</strong> ${task.completed ? "Completada" : "Pendiente"}</p>

            <div class="task-actions">
                <button class="edit-button" data-action="edit" data-id="${task.id}">
                    Editar
                </button>

                <button class="delete-button" data-action="delete" data-id="${task.id}">
                    Eliminar
                </button>

                <button class="complete-button" data-action="complete" data-id="${task.id}">
                    ${task.completed ? "Reabrir" : "Completar"}
                </button>
            </div>
        `;

        taskList.appendChild(card);
    });

    updateSummary();
}

// Proteger el contenido de texto
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Actualizar resumen
function updateSummary() {

    totalTasks.textContent = tasks.length;

    pendingTasks.textContent =
        tasks.filter(task => !task.completed).length;

    completedTasks.textContent =
        tasks.filter(task => task.completed).length;
}

// Registrar o actualizar tarea
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = taskName.value.trim();
    const description = taskDescription.value.trim();
    const date = taskDate.value;
    const priority = taskPriority.value;

    if (!name || !description || !date || !priority) {
        alert("Por favor, completa todos los campos.");
        return;
    }

    if (taskId.value) {

        const index = tasks.findIndex(
            task => task.id === Number(taskId.value)
        );

        if (index !== -1) {
            tasks[index] = {
                ...tasks[index],
                name,
                description,
                date,
                priority
            };
        }

        alert("Tarea actualizada correctamente.");

    } else {

        const newTask = {
            id: Date.now(),
            name,
            description,
            date,
            priority,
            completed: false
        };

        tasks.push(newTask);

        alert("Tarea registrada correctamente.");
    }

    saveTasks();
    renderTasks(searchInput.value);
    resetForm();
});

// Editar, eliminar o completar tareas
taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    if (action === "edit") {

        taskId.value = task.id;
        taskName.value = task.name;
        taskDescription.value = task.description;
        taskDate.value = task.date;
        taskPriority.value = task.priority;

        formTitle.textContent = "Editar tarea";
        submitButton.textContent = "Actualizar tarea";
        cancelButton.hidden = false;

        taskForm.scrollIntoView({ behavior: "smooth" });
    }

    if (action === "delete") {

        if (confirm("¿Deseas eliminar esta tarea?")) {

            tasks = tasks.filter(item => item.id !== id);

            saveTasks();
            renderTasks(searchInput.value);

            alert("Tarea eliminada correctamente.");
        }
    }

    if (action === "complete") {

        task.completed = !task.completed;

        saveTasks();
        renderTasks(searchInput.value);
    }
});

// Buscar tareas
searchInput.addEventListener("input", function() {
    renderTasks(searchInput.value);
});

// Cancelar edición
cancelButton.addEventListener("click", resetForm);

// Limpiar formulario
function resetForm() {

    taskForm.reset();

    taskId.value = "";

    formTitle.textContent = "Registrar nueva tarea";
    submitButton.textContent = "Guardar tarea";

    cancelButton.hidden = true;
}
