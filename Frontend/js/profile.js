/* =====================================================
   CAMPUSPLUS - PROFILE (student + admin)
   ===================================================== */

document.addEventListener("DOMContentLoaded", async function () {

    const isAdmin = location.pathname.includes("/admin/");
    const el = id => document.getElementById(id);
    const set = (id, value) => { const e = el(id); if (e) { e.textContent = value || "—"; } };

    const YEAR = { first: "First Year", second: "Second Year", third: "Third Year", fourth: "Fourth Year" };

    let profile = null;


    async function load() {

        try {
            profile = await CP.get(isAdmin ? "/admin/profile" : "/student/profile");
        } catch (error) {
            CP.toast(error.message, "error");
            return;
        }

        el("profileAvatar").textContent = profile.name.trim().charAt(0).toUpperCase();
        set("profileName", profile.name);
        set("infoEmail", profile.email);

        if (isAdmin) {

            set("profileSub", "Administrator • " + profile.email);
            set("infoRole", profile.role);
            set("infoSince", CP.formatDate(profile.since));
            set("statStudents", profile.students_registered);
            set("statAnnouncements", profile.announcements_posted);
            el("editName").value = profile.name;

        } else {

            set("profileSub", profile.prn + " • " + profile.department);
            set("infoPrn", profile.prn);
            set("infoDepartment", profile.department);
            set("infoYear", YEAR[profile.year] || profile.year);
            set("infoDivision", profile.division);
            set("infoRoll", profile.roll_number);
            set("infoMobile", profile.mobile);
            set("infoSince", CP.formatDate(profile.registered_on));
            set("statTotal", profile.complaints.total);
            set("statPending", profile.complaints.pending);
            set("statProgress", profile.complaints.in_progress);
            set("statResolved", profile.complaints.resolved);
            el("editMobile").value = profile.mobile || "";

        }

    }


    /* save editable details */
    el("detailsForm").addEventListener("submit", async function (event) {

        event.preventDefault();

        try {
            const body = isAdmin ? { name: el("editName").value.trim() }
                                 : { mobile: el("editMobile").value.trim() };
            await CP.put(isAdmin ? "/admin/profile" : "/student/profile", body);

            if (isAdmin) { localStorage.setItem("cp_name", body.name); }

            CP.toast("Profile updated.", "success");
            await load();

        } catch (error) {
            CP.toast(error.message, "error");
        }

    });


    /* change password */
    el("passwordForm").addEventListener("submit", async function (event) {

        event.preventDefault();

        const current = el("currentPassword").value;
        const next = el("newPassword").value;

        if (next !== el("confirmPassword").value) {
            CP.toast("New passwords do not match.", "error");
            return;
        }

        try {
            await CP.post("/auth/change-password", { current_password: current, new_password: next });
            CP.toast("Password changed successfully.", "success");
            event.target.reset();
        } catch (error) {
            CP.toast(error.message, "error");
        }

    });

    await load();

});
