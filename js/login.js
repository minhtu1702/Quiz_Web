document.addEventListener("DOMContentLoaded", () => {
    redirectIfLoggedIn();

    const form = document.querySelector("#loginForm");
    const message = document.querySelector("#formMessage");

    form.addEventListener("submit", event => {
        event.preventDefault();
        clearFormErrors(form);
        clearMessage(message);

        const accountInput = document.querySelector("#account");
        const passwordInput = document.querySelector("#password");
        const account = accountInput.value.trim();
        const password = passwordInput.value.trim();
        let isValid = true;

        if (account.length < 3) {
            setFieldError(accountInput, "Vui lòng nhập username hoặc email từ 3 ký tự trở lên.");
            isValid = false;
        }

        if (password.length < 6) {
            setFieldError(passwordInput, "Mật khẩu phải có ít nhất 6 ký tự.");
            isValid = false;
        }

        if (!isValid) {
            showMessage(message, "Vui lòng kiểm tra lại thông tin đăng nhập.", "error");
            return;
        }

        const users = getJSON(STORAGE_KEYS.users, []);
        const foundUser = users.find(user =>
            (normalizeText(user.username) === normalizeText(account) || normalizeText(user.email) === normalizeText(account))
            && user.password === password
        );

        if (!foundUser) {
            showMessage(message, "Tài khoản hoặc mật khẩu không chính xác.", "error");
            return;
        }

        setJSON(STORAGE_KEYS.currentUser, {
            username: foundUser.username,
            email: foundUser.email,
            fullName: foundUser.fullName || foundUser.username
        });
        window.location.href = "exams.html";
    });
});
