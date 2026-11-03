/* =====================================================
   CAMPUSPLUS - ADMIN ANNOUNCEMENTS (add / edit / delete)
   ===================================================== */

document.addEventListener("DOMContentLoaded", async function () {

    const searchInput = document.getElementById("announcementSearch");
    const clearButton = document.getElementById("clearAnnouncementSearch");
    const filterButtons = document.querySelectorAll(".announcement-filter");
    const list = document.getElementById("announcementsList");
    const noAnnouncements = document.getElementById("noAnnouncements");
    const addButton = document.getElementById("addAnnouncementBtn");

    const STYLE = {
        "important": { icon: "!", cls: "important", label: "Important" },
        "maintenance": { icon: "⚙", cls: "maintenance", label: "Maintenance" },
        "complaint-update": { icon: "↻", cls: "update", label: "Complaint Update" }
    };

    let announcements = [];
    let currentFilter = "all";
    let editingId = null;


    /* ---------- popup form ---------- */

    const modal = document.createElement("div");
    modal.className = "ann-modal";
    modal.innerHTML = `
        <div class="ann-modal-box">
            <h2 id="annModalTitle">Add Announcement</h2>
            <label for="annTitle">Title</label>
            <input type="text" id="annTitle" maxlength="200" placeholder="Announcement title">
            <label for="annCategory">Category</label>
            <select id="annCategory">
                <option value="important">Important</option>
                <option value="maintenance">Maintenance</option>
                <option value="complaint-update">Complaint Update</option>
            </select>
            <label for="annDescription">Description</label>
            <textarea id="annDescription" rows="5" maxlength="1000" placeholder="Write the announcement..."></textarea>
            <div class="ann-modal-actions">
                <button type="button" class="ann-cancel" id="annCancel">Cancel</button>
                <button type="button" class="ann-save" id="annSave">Save</button>
            </div>
        </div>`;
    document.body.appendChild(modal);

    const titleInput = modal.querySelector("#annTitle");
    const categoryInput = modal.querySelector("#annCategory");
    const descriptionInput = modal.querySelector("#annDescription");


    function openForm(announcement) {
        editingId = announcement ? announcement.id : null;
        modal.querySelector("#annModalTitle").textContent =
            announcement ? "Edit Announcement" : "Add Announcement";
        titleInput.value = announcement ? announcement.title : "";
        categoryInput.value = announcement ? announcement.category : "important";
        descriptionInput.value = announcement ? announcement.description : "";
        modal.classList.add("open");
        titleInput.focus();
    }

    function closeForm() {
        modal.classList.remove("open");
    }

    modal.querySelector("#annCancel").addEventListener("click", closeForm);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) { closeForm(); }
    });

    modal.querySelector("#annSave").addEventListener("click", async function () {

        const body = {
            title: titleInput.value.trim(),
            category: categoryInput.value,
            description: descriptionInput.value.trim()
        };

        if (!body.title || !body.description) {
            CP.toast("Please enter the title and description.", "error");
            return;
        }

        try {
            if (editingId) {
                await CP.put("/announcements/" + editingId, body);
                CP.toast("Announcement updated.", "success");
            } else {
                await CP.post("/announcements", body);
                CP.toast("Announcement added.", "success");
            }
            closeForm();
            await load();
        } catch (error) {
            CP.toast(error.message, "error");
        }

    });


    /* ---------- list ---------- */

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
                <div class="announcement-actions">
                    <button class="edit-btn" type="button" data-edit="${a.id}">Edit</button>
                    <button class="delete-btn" type="button" data-delete="${a.id}">Delete</button>
                </div>
            </div>
        </article>`;

    }

    function render() {

        const text = searchInput.value.toLowerCase().trim();

        const visible = announcements.filter(function (a) {
            const matchesFilter = currentFilter === "all" || a.category === currentFilter;
            const matchesSearch = !text ||
                (a.title + " " + a.description).toLowerCase().includes(text);
            return matchesFilter && matchesSearch;
        });

        list.innerHTML = visible.map(cardHTML).join("");
        noAnnouncements.style.display = visible.length === 0 ? "block" : "none";
        clearButton.style.display = text ? "block" : "none";

    }

    async function load() {
        try {
            announcements = await CP.get("/announcements");
        } catch (error) {
            CP.toast(error.message, "error");
        }
        render();
    }


    list.addEventListener("click", async function (event) {

        const editId = event.target.dataset.edit;
        const deleteId = event.target.dataset.delete;

        if (editId) {
            openForm(announcements.find(a => String(a.id) === editId));
        }

        if (deleteId) {
            const item = announcements.find(a => String(a.id) === deleteId);
            if (confirm('Are you sure you want to delete "' + item.title + '"?')) {
                try {
                    await CP.del("/announcements/" + deleteId);
                    CP.toast("Announcement deleted.", "success");
                    await load();
                } catch (error) {
                    CP.toast(error.message, "error");
                }
            }
        }

    });

    addButton.addEventListener("click", function () { openForm(null); });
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

    await load();

});
