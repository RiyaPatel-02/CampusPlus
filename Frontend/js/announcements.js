/* =====================================================
   CAMPUSPLUS - STUDENT ANNOUNCEMENTS (live from backend)
   ===================================================== */

document.addEventListener("DOMContentLoaded", async function () {

    const searchInput = document.getElementById("announcementSearch");
    const clearButton = document.getElementById("clearAnnouncementSearch");
    const filterButtons = document.querySelectorAll(".announcement-filter");
    const list = document.getElementById("announcementsList");
    const noAnnouncements = document.getElementById("noAnnouncements");
    const countElement = document.getElementById("announcementCount");

    const STYLE = {
        "important": { icon: "!", cls: "important", label: "Important" },
        "maintenance": { icon: "⚙", cls: "maintenance", label: "Maintenance" },
        "complaint-update": { icon: "↻", cls: "update", label: "Complaint Update" }
    };

    let announcements = [];
    let currentFilter = "all";


    function cardHTML(a) {

        const s = STYLE[a.category] || STYLE["important"];

        return `
        <article class="announcement-card" data-category="${a.category}">
            <div class="announcement-icon ${s.cls}">${s.icon}</div>
            <div class="announcement-content">
                <div class="announcement-top">
                    <div>
                        <span class="category ${s.cls}">${s.label}</span>
                        <h3>${CP.esc(a.title)}</h3>
                    </div>
                    <span class="announcement-date">${CP.formatDate(a.date)}</span>
                </div>
                <p>${CP.esc(a.description)}</p>
            </div>
        </article>`;

    }


    function render() {

        const text = searchInput.value.toLowerCase().trim();

        const visible = announcements.filter(function (a) {

            const matchesFilter = currentFilter === "all" || a.category === currentFilter;

            const matchesSearch = !text ||
                (a.title + " " + a.description + " " +
                 (STYLE[a.category] || {}).label + " " + CP.formatDate(a.date))
                    .toLowerCase().includes(text);

            return matchesFilter && matchesSearch;

        });

        list.innerHTML = visible.map(cardHTML).join("");

        noAnnouncements.style.display = visible.length === 0 ? "block" : "none";

        countElement.textContent =
            visible.length + (visible.length === 1 ? " Update" : " Updates");

        clearButton.style.display = text ? "block" : "none";

    }


    searchInput.addEventListener("input", render);

    clearButton.addEventListener("click", function () {
        searchInput.value = "";
        render();
        searchInput.focus();
    });

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            filterButtons.forEach(b => b.classList.remove("active"));
            button.classList.add("active");
            currentFilter = button.dataset.filter;
            render();
        });
    });


    try {
        announcements = await CP.get("/announcements");
    } catch (error) {
        CP.toast(error.message, "error");
    }

    render();

});
