/* ========================================
   CampusPlus - Dashboard JavaScript
   ======================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* Highlight active navigation item */

    const currentPage = window.location.pathname.split("/").pop();

    const navItems = document.querySelectorAll(".nav-item");

    navItems.forEach(function (item) {

        const linkPage = item.getAttribute("href");

        if (linkPage === currentPage) {
            item.classList.add("active");
        }

    });


    /* Dashboard statistic cards */

    const statCards = document.querySelectorAll(".stat-card");

    statCards.forEach(function (card) {

        card.addEventListener("click", function () {

            card.classList.add("selected");

            setTimeout(function () {
                card.classList.remove("selected");
            }, 200);

        });

    });

});

/* ========================================
   CampusPlus - Live dashboard data (backend)
   ======================================== */

document.addEventListener("DOMContentLoaded", async function () {

    if (typeof CP === "undefined" || !/dashboard\.html$/.test(location.pathname)) {
        return;
    }

    const isAdmin = location.pathname.includes("/admin/");

    const pad = n => String(n).padStart(2, "0");

    const statusClass = {
        "Pending": "status-pending",
        "In Progress": "status-progress",
        "Resolved": "status-completed",
        "Rejected": "status-rejected"
    };

    try {

        const data = await CP.get(isAdmin ? "/dashboard/admin" : "/dashboard/student");

        /* Welcome heading */
        const heading = document.querySelector(".welcome-section h1");
        const firstName = (data.name || "").split(" ")[0];

        if (heading && firstName) {
            heading.textContent = isAdmin
                ? "Welcome, " + firstName + "!"
                : "Hello, " + firstName + "!";
        }

        /* Statistic cards: total, pending, in progress, completed */
        const values = [data.stats.total, data.stats.pending,
                        data.stats.in_progress, data.stats.resolved];

        document.querySelectorAll(".dashboard-stats .stat-card h3").forEach(function (el, i) {
            el.textContent = pad(values[i] || 0);
        });

        /* Recent complaints */
        const list = document.querySelector(".complaint-list");

        if (list) {

            list.innerHTML = data.recent_complaints.length
                ? data.recent_complaints.map(function (c) {
                    return `
                    <div class="complaint-row">
                        <div class="complaint-info">
                            <strong>${CP.esc(c.subject)}</strong>
                            <span>${CP.esc(c.location)}${isAdmin ? " • " + CP.esc(c.student) : ""}</span>
                        </div>
                        <span class="status ${statusClass[c.status] || "status-pending"}">${CP.esc(c.status)}</span>
                    </div>`;
                }).join("")
                : '<div class="complaint-row"><div class="complaint-info"><strong>No complaints yet</strong></div></div>';

        }

        /* Student: latest announcements */
        const announcementList = document.querySelector(".announcement-list");

        if (announcementList && data.announcements) {

            const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                            "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

            announcementList.innerHTML = data.announcements.length
                ? data.announcements.map(function (a) {
                    const p = a.date.split("-");
                    const text = a.description.length > 70
                        ? a.description.slice(0, 70) + "..." : a.description;
                    return `
                    <div class="announcement-item">
                        <div class="announcement-date">
                            <strong>${p[2]}</strong>
                            <span>${months[+p[1] - 1]}</span>
                        </div>
                        <div>
                            <strong>${CP.esc(a.title)}</strong>
                            <p>${CP.esc(text)}</p>
                        </div>
                    </div>`;
                }).join("")
                : '<div class="announcement-item"><div><strong>No announcements yet</strong></div></div>';

        }

        /* Admin: system status */
        const statusList = document.querySelector(".system-status-list");

        if (statusList && data.services) {

            statusList.innerHTML = data.services.map(function (s) {
                const dot = s.status === "Operational" ? "online"
                          : s.status === "Maintenance" ? "maintenance" : "unavailable";
                return `
                <div class="system-status-item">
                    <div class="system-status-name">
                        <span class="status-dot ${dot}"></span>
                        ${CP.esc(s.name)}
                    </div>
                    <strong>${CP.esc(s.status)}</strong>
                </div>`;
            }).join("");

        }

    } catch (error) {

        CP.toast(error.message, "error");

    }

});
