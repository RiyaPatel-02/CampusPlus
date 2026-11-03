const studentBtn = document.getElementById("studentBtn");
const adminBtn = document.getElementById("adminBtn");

const emailLabel = document.getElementById("emailLabel");
const emailInput = document.getElementById("email");

const registerSection = document.getElementById("registerSection");
const loginForm = document.getElementById("loginForm");


studentBtn.addEventListener("click", function () {

    studentBtn.classList.add("active");
    adminBtn.classList.remove("active");

    emailLabel.textContent = "Student Email ID";
    emailInput.placeholder = "Enter your student email";

    registerSection.style.display = "block";
});


adminBtn.addEventListener("click", function () {

    adminBtn.classList.add("active");
    studentBtn.classList.remove("active");

    emailLabel.textContent = "Admin Email ID";
    emailInput.placeholder = "Enter your admin email";

    registerSection.style.display = "none";
});


/* Message shown when a protected page sent you here */
const notice = sessionStorage.getItem("cp_notice");
if (notice) {
    sessionStorage.removeItem("cp_notice");
    window.addEventListener("load", function () { CP.toast(notice, "info"); });
}


/* Already logged in? go straight to the dashboard */
if (CP.session.token && CP.session.role) {
    location.href = CP.session.role + "/dashboard.html";
}


loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const role = adminBtn.classList.contains("active") ? "admin" : "student";
    const button = loginForm.querySelector(".login-btn");

    button.disabled = true;
    button.textContent = "Logging in...";

    try {
        const result = await CP.login(
            emailInput.value.trim(),
            document.getElementById("password").value,
            role
        );
        location.href = result.role + "/dashboard.html";
    } catch (error) {
        CP.toast(error.message, "error");
        button.disabled = false;
        button.textContent = "Login";
    }

});
