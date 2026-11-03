const sendForm = document.getElementById("sendForm");
const resetForm = document.getElementById("resetForm");
const hint = document.getElementById("forgotHint");
const emailField = document.getElementById("fpEmail");

document.getElementById("fpOtp").addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
});

sendForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const button = sendForm.querySelector("button");
    button.disabled = true;
    try {
        await CP.post("/auth/forgot-password/send", { email: emailField.value.trim() }, { noRedirect: true });
        CP.toast("If this email is registered, an OTP has been sent.", "success");
        hint.textContent = "Enter the OTP sent to " + emailField.value.trim() + " and choose a new password.";
        sendForm.style.display = "none";
        resetForm.style.display = "block";
    } catch (error) {
        CP.toast(error.message, "error");
        button.disabled = false;
    }
});

resetForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const password = document.getElementById("fpPassword").value;
    if (password !== document.getElementById("fpConfirm").value) {
        CP.toast("Passwords do not match.", "error");
        return;
    }
    try {
        await CP.post("/auth/forgot-password/reset", {
            email: emailField.value.trim(),
            otp: document.getElementById("fpOtp").value,
            new_password: password
        }, { noRedirect: true });
        CP.toast("Password reset successful. Please log in.", "success");
        setTimeout(function () { location.href = "login.html"; }, 1500);
    } catch (error) {
        CP.toast(error.message, "error");
    }
});
