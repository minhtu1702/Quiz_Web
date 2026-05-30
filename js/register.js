document.addEventListener("DOMContentLoaded", () => {
    redirectIfLoggedIn();

    const form = document.querySelector("#registerForm");
    const message = document.querySelector("#formMessage");

    form.addEventListener("submit", event => {
        event.preventDefault();
        clearFormErrors(form);
        clearMessage(message);

        const fullNameInput = document.querySelector("#fullName");
        const usernameInput = document.querySelector("#username");
        const emailInput = document.querySelector("#email");
        const passwordInput = document.querySelector("#password");
        const confirmPasswordInput = document.querySelector("#confirmPassword");

        const fullName = fullNameInput.value.trim();
        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();
        let isValid = true;

        if (fullName.length < 2) {
            setFieldError(fullNameInput, "Họ tên phải có ít nhất 2 ký tự.");
            isValid = false;
        }

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
            setFieldError(usernameInput, "Username chỉ gồm chữ, số, dấu gạch dưới và dài 3-20 ký tự.");
            isValid = false;
        }

        if (!isValidEmail(email)) {
            setFieldError(emailInput, "Email chưa đúng định dạng. Ví dụ: name@example.com");
            isValid = false;
        }

        if (!/^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(password)) {
            setFieldError(passwordInput, "Mật khẩu cần ít nhất 6 ký tự, gồm chữ và số.");
            isValid = false;
        }

        if (confirmPassword !== password) {
            setFieldError(confirmPasswordInput, "Mật khẩu nhập lại không khớp.");
            isValid = false;
        }

        const users = getJSON(STORAGE_KEYS.users, []);
        const existed = users.some(user =>
            normalizeText(user.username) === normalizeText(username) || normalizeText(user.email) === normalizeText(email)
        );

        if (existed) {
            showMessage(message, "Username hoặc email đã tồn tại.", "error");
            return;
        }

        if (!isValid) {
            showMessage(message, "Vui lòng sửa các lỗi trong biểu mẫu đăng ký.", "error");
            return;
        }

        users.push({ fullName, username, email, password });
        setJSON(STORAGE_KEYS.users, users);
        showMessage(message, "Đăng ký thành công. Đang chuyển sang đăng nhập...", "success");
        setTimeout(() => window.location.href = "login.html", 900);
    });
});
