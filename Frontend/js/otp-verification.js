document.addEventListener("DOMContentLoaded", function () {

    const storedData = sessionStorage.getItem("campusPlusRegistration");

    const emailDisplay = document.getElementById("emailDisplay");
    const otpForm = document.getElementById("otpForm");
    const otpInput = document.getElementById("otp");
    const message = document.getElementById("message");
    const resendOtp = document.getElementById("resendOtp");


    if (!storedData) {
        window.location.href = "registration.html";
        return;
    }

    const studentData = JSON.parse(storedData);

    emailDisplay.textContent = studentData.email;


    function show(text, ok) {
        message.textContent = text;
        message.style.color = ok ? "#198754" : "#c0392b";
    }


    /* OTP input: numbers only */
    otpInput.addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "");
    });


    /* Verify OTP with the backend */
    otpForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const enteredOTP = otpInput.value.trim();

        if (enteredOTP.length !== 6) {
            show("Please enter a valid 6-digit OTP.", false);
            return;
        }

        try {
            await CP.post("/auth/verify-otp", {
                prn: studentData.studentId,
                otp: enteredOTP
            }, { noRedirect: true });

            sessionStorage.removeItem("campusPlusRegistration");
            show("✓ Account verified successfully!", true);

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {
            show(error.message, false);
            otpInput.value = "";
        }

    });


    /* Resend OTP (the server allows one every 30 seconds) */
    let waiting = false;

    resendOtp.addEventListener("click", async function (event) {

        if (event.preventDefault) { event.preventDefault(); }
        if (waiting) { return; }

        try {
            await CP.post("/auth/send-otp", {
                prn: studentData.studentId,
                email: studentData.email
            }, { noRedirect: true });

            show("A new verification code has been sent to your college email.", true);

            waiting = true;
            setTimeout(function () { waiting = false; }, 30000);

        } catch (error) {
            show(error.message, false);
        }

    });

});
