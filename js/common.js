const STORAGE_KEYS = {
    users: "quiz_users",
    currentUser: "quiz_current_user",
    selectedExam: "quiz_selected_exam",
    userAnswers: "quiz_user_answers",
    result: "quiz_result"
};

const DEFAULT_USER = {
    username: "admin",
    email: "admin@example.com",
    password: "123456",
    fullName: "Quản trị mẫu"
};

function getJSON(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (error) {
        return fallback;
    }
}

function setJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function initDefaultUser() {
    const users = getJSON(STORAGE_KEYS.users, []);
    const existed = users.some(user => user.username === DEFAULT_USER.username || user.email === DEFAULT_USER.email);
    if (!existed) {
        users.push(DEFAULT_USER);
        setJSON(STORAGE_KEYS.users, users);
    }
}

function getCurrentUser() {
    return getJSON(STORAGE_KEYS.currentUser, null);
}

function requireLogin() {
    if (!getCurrentUser()) {
        window.location.href = "login.html";
    }
}

function redirectIfLoggedIn() {
    if (getCurrentUser()) {
        window.location.href = "exams.html";
    }
}

function logout() {
    localStorage.removeItem(STORAGE_KEYS.currentUser);
    localStorage.removeItem(STORAGE_KEYS.selectedExam);
    localStorage.removeItem(STORAGE_KEYS.userAnswers);
    localStorage.removeItem(STORAGE_KEYS.result);
    window.location.href = "login.html";
}

function showMessage(element, text, type = "error") {
    if (!element) return;
    element.textContent = text;
    element.className = `message ${type}`;
    element.removeAttribute("hidden");
}

function clearMessage(element) {
    if (!element) return;
    element.textContent = "";
    element.className = "message";
    element.setAttribute("hidden", "hidden");
}

function setFieldError(input, message) {
    const errorElement = document.querySelector(`[data-error-for="${input.id}"]`);
    if (errorElement) errorElement.textContent = message;
    input.classList.toggle("input-error", Boolean(message));
}

function clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach(error => error.textContent = "");
    form.querySelectorAll("input").forEach(input => input.classList.remove("input-error"));
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function normalizeText(value) {
    return value.trim().toLowerCase();
}

function setupHeaderUser() {
    const user = getCurrentUser();
    const userNameElement = document.querySelector("[data-current-user]");
    if (userNameElement && user) {
        userNameElement.textContent = user.fullName || user.username;
    }

    const logoutButton = document.querySelector("[data-logout]");
    if (logoutButton) logoutButton.addEventListener("click", logout);
}

async function fetchJSON(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Không đọc được dữ liệu: ${path}`);
    return await response.json();
}

function getAnswerLetter(index) {
    return ["A", "B", "C", "D", "E", "F"][index] || "?";
}

initDefaultUser();
