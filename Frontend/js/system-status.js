/* =====================================================
   CAMPUSPLUS - ADMIN SYSTEM STATUS
   ===================================================== */

document.addEventListener("DOMContentLoaded", async function () {

    const grid = document.getElementById("serviceGrid");
    const banner = document.getElementById("statusBanner");
    const totals = document.getElementById("totalsRow");


    function render(data) {

        const states = data.services.map(s => s.status).concat(data.database);

        banner.className = "pp-banner " +
            (states.includes("Unavailable") ? "bad" : states.includes("Maintenance") ? "warn" : "ok");

        banner.textContent =
            states.includes("Unavailable") ? "Some services are unavailable"
            : states.includes("Maintenance") ? "Some services are under maintenance"
            : "All systems operational";

        grid.innerHTML = data.services.map(function (s) {
            return `
            <div class="pp-card pp-service" data-id="${s.id}">
                <div class="pp-service-top">
                    <h3>${CP.esc(s.name)}</h3>
                    <span class="pp-pill ${s.status}">${s.status}</span>
                </div>
                <div class="pp-field">
                    <select class="status-select">
                        ${["Operational", "Maintenance", "Unavailable"].map(o =>
                            `<option ${o === s.status ? "selected" : ""}>${o}</option>`).join("")}
                    </select>
                </div>
                <div class="pp-field">
                    <input type="text" class="status-note" maxlength="300"
                           value="${CP.esc(s.description)}" placeholder="Short note (optional)">
                </div>
                <button class="pp-btn small save-status" type="button">Save</button>
                <span class="pp-updated">Updated: ${CP.esc(s.updated_at)}</span>
            </div>`;
        }).join("");

        const t = data.totals;

        totals.innerHTML = [
            ["Registered Students", t.students_registered],
            ["Student Records", t.student_records],
            ["Complaints", t.complaints],
            ["Announcements", t.announcements],
            ["Campus Locations", t.locations]
        ].map(x => `<div class="pp-stat"><span>${x[0]}</span><strong>${x[1]}</strong></div>`).join("");

        document.getElementById("dbStatus").textContent = data.database;

    }


    async function load() {
        try {
            render(await CP.get("/admin/system-status"));
        } catch (error) {
            CP.toast(error.message, "error");
        }
    }


    grid.addEventListener("click", async function (event) {

        if (!event.target.classList.contains("save-status")) { return; }

        const card = event.target.closest(".pp-service");

        try {
            await CP.put("/admin/system-status/" + card.dataset.id, {
                status: card.querySelector(".status-select").value,
                description: card.querySelector(".status-note").value
            });
            CP.toast("System status updated.", "success");
            await load();
        } catch (error) {
            CP.toast(error.message, "error");
        }

    });

    await load();

});
