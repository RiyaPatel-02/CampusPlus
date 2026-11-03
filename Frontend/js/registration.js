const idCardInput = document.getElementById("idCard");
const idCardPreview = document.getElementById("idCardPreview");


/* ID card: check type and size, then show a small preview */
idCardInput.addEventListener("change", function () {

    const file = idCardInput.files[0];

    idCardPreview.style.display = "none";

    if (!file) {
        return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        CP.toast("Please upload a JPG, PNG or WEBP image.", "error");
        idCardInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        CP.toast("Image size cannot exceed 5 MB.", "error");
        idCardInput.value = "";
        return;
    }

    idCardPreview.src = URL.createObjectURL(file);
    idCardPreview.style.display = "block";

});


document
    .getElementById("registrationForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            CP.toast("Passwords do not match.", "error");
            return;
        }

        if (password.length < 8) {
            CP.toast("Password must be at least 8 characters.", "error");
            return;
        }

        if (idCardInput.files.length === 0) {
            CP.toast("Please upload a photo of your ID card.", "error");
            return;
        }

        const departmentSelect = document.getElementById("department");

        const form = {
            fullName: document.getElementById("fullName").value.trim(),
            email: document.getElementById("email").value.trim(),
            studentId: document.getElementById("studentId").value.trim()
        };

        const data = new FormData();
        data.append("full_name", form.fullName);
        data.append("email", form.email);
        data.append("mobile", document.getElementById("mobile").value.trim());
        data.append("prn", form.studentId);
        data.append("department", departmentSelect.value);
        data.append("year", document.getElementById("year").value);
        data.append("division", document.getElementById("division").value);
        data.append("roll_number", document.getElementById("rollNumber").value);
        data.append("password", password);
        data.append("id_card", idCardInput.files[0]);

        const button = event.target.querySelector("button[type='submit']");
        const label = button ? button.textContent : "";

        if (button) {
            button.disabled = true;
            button.textContent = "Checking your ID card...";
        }

        try {

            /* The backend reads the PRN on the ID card and compares it with the entered PRN */
            const result = await CP.postForm("/auth/register", data);

            /* Only non-secret details are kept for the next two steps. The password is NOT stored. */
            sessionStorage.setItem("campusPlusRegistration", JSON.stringify({
                fullName: form.fullName,
                email: form.email,
                studentId: form.studentId,
                department: result.department || departmentSelect.options[departmentSelect.selectedIndex].text.trim()
            }));

            location.href = "verify-student.html";

        } catch (error) {

            CP.toast(error.message, "error");

            if (button) {
                button.disabled = false;
                button.textContent = label;
            }

        }

    });
