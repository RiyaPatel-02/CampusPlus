document.addEventListener("DOMContentLoaded", async function () {

    const storedData = sessionStorage.getItem("campusPlusRegistration");

    const statusElement = document.getElementById("verificationStatus");
    const continueButton = document.getElementById("continueVerification");

    const nameElement = document.getElementById("studentName");
    const prnElement = document.getElementById("studentPRN");
    const departmentElement = document.getElementById("studentDepartment");


    function showError(text) {
        statusElement.textContent = "⚠️ " + text;
        statusElement.style.background = "#fff0f0";
        statusElement.style.color = "#c0392b";
        continueButton.disabled = true;
    }


    if (!storedData) {
        showError("Registration information was not found. Please register again.");
        return;
    }

    const studentData = JSON.parse(storedData);

    nameElement.textContent = studentData.fullName;
    prnElement.textContent = studentData.studentId;
    departmentElement.textContent = studentData.department;


    /* Ask the backend to confirm the ID card check was completed */
    try {
        const result = await CP.post("/auth/verify-student", {
            prn: studentData.studentId,
            email: studentData.email
        }, { noRedirect: true });

        nameElement.textContent = result.name;
        departmentElement.textContent = result.department;

        statusElement.textContent =
            "✓ ID card verified. A verification code will be sent to " + result.email_masked;
        statusElement.style.background = "#eefaf0";
        statusElement.style.color = "#176b2c";
        continueButton.disabled = false;

    } catch (error) {
        showError(error.message);
        return;
    }


    /* Send the OTP, then go to the OTP page */
    continueButton.addEventListener("click", async function () {

        continueButton.disabled = true;

        try {
            await CP.post("/auth/send-otp", {
                prn: studentData.studentId,
                email: studentData.email
            }, { noRedirect: true });

            window.location.href = "otp-verification.html";

        } catch (error) {
            /* 429 = an OTP was just sent, so simply continue */
            if (error.status === 429) {
                window.location.href = "otp-verification.html";
                return;
            }
            CP.toast(error.message, "error");
            continueButton.disabled = false;
        }

    });

});
