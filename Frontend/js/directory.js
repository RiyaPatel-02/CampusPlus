/* =====================================================
   CAMPUSPLUS - CAMPUS DIRECTORY (student view + admin manage)
   ===================================================== */

document.addEventListener("DOMContentLoaded", async function () {

    const isAdmin = location.pathname.includes("/admin/");

    const grid = document.getElementById("locationGrid");
    const search = document.getElementById("locationSearch");
    const deptSelect = document.getElementById("departmentFilter");
    const chips = document.querySelectorAll(".pp-chip");
    const count = document.getElementById("locationCount");

    const TYPE_LABEL = { LAB: "Lab", CLASSROOM: "Classroom", OTHER: "Other" };

    let locations = [];
    let typeFilter = "ALL";
    let editingId = null;


    function cardHTML(l) {

        const meta = [l.building, l.floor, l.block].filter(Boolean)
            .map(x => "<li>" + CP.esc(x) + "</li>").join("");

        return `
        <div class="pp-card loc-card">
            <div class="loc-top">
                <span class="pp-badge ${l.type.toLowerCase()}">${TYPE_LABEL[l.type]}</span>
                <span class="loc-dept">${CP.esc(l.department)}</span>
            </div>
            <h3>${CP.esc(l.name)}</h3>
            <ul class="loc-meta">${meta}</ul>
            ${l.description ? '<p class="loc-desc">' + CP.esc(l.description) + "</p>" : ""}
            ${isAdmin
                ? `<div class="loc-actions">
                       <button class="pp-btn small light" data-edit="${l.id}" type="button">Edit</button>
                       <button class="pp-btn small danger" data-delete="${l.id}" type="button">Delete</button>
                   </div>`
                : '<a class="pp-link" href="submit-complaint.html">Report an issue &rarr;</a>'}
        </div>`;

    }


    function render() {

        const text = search.value.toLowerCase().trim();
        const dept = deptSelect.value;

        const visible = locations.filter(function (l) {
            return (typeFilter === "ALL" || l.type === typeFilter) &&
                   (!dept || l.department === dept) &&
                   (!text || (l.name + " " + l.department + " " + l.building + " " + l.floor + " " + l.block)
                        .toLowerCase().includes(text));
        });

        grid.innerHTML = visible.length
            ? visible.map(cardHTML).join("")
            : '<div class="pp-empty">No locations found. Try another search or filter.</div>';

        count.textContent = visible.length + (visible.length === 1 ? " location" : " locations");

    }


    function fillDepartments() {

        const departments = [...new Set(locations.map(l => l.department).filter(Boolean))].sort();
        const current = deptSelect.value;

        deptSelect.innerHTML = '<option value="">All Departments</option>' +
            departments.map(d => `<option value="${CP.esc(d)}">${CP.esc(d)}</option>`).join("");

        deptSelect.value = departments.includes(current) ? current : "";

    }


    async function load() {
        try {
            locations = await CP.get("/directory");
        } catch (error) {
            CP.toast(error.message, "error");
        }
        fillDepartments();
        render();
    }


    search.addEventListener("input", render);
    deptSelect.addEventListener("change", render);

    chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
            chips.forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            typeFilter = chip.dataset.type;
            render();
        });
    });


    /* ---------- admin: add / edit / delete ---------- */

    if (isAdmin) {

        const modal = document.getElementById("locationModal");
        const f = id => document.getElementById(id);

        function openForm(l) {
            editingId = l ? l.id : null;
            f("locModalTitle").textContent = l ? "Edit Location" : "Add Location";
            f("locName").value = l ? l.name : "";
            f("locType").value = l ? l.type : "LAB";
            f("locDepartment").value = l ? l.department : "";
            f("locBuilding").value = l ? l.building : "";
            f("locFloor").value = l ? l.floor : "";
            f("locBlock").value = l ? l.block : "";
            f("locDescription").value = l ? l.description : "";
            modal.classList.add("open");
            f("locName").focus();
        }

        const closeForm = () => modal.classList.remove("open");

        document.getElementById("addLocationBtn").addEventListener("click", () => openForm(null));
        f("locCancel").addEventListener("click", closeForm);
        modal.addEventListener("click", e => { if (e.target === modal) { closeForm(); } });

        f("locSave").addEventListener("click", async function () {

            const body = {
                name: f("locName").value.trim(),
                location_type: f("locType").value,
                department: f("locDepartment").value.trim(),
                building: f("locBuilding").value.trim(),
                floor: f("locFloor").value.trim(),
                block: f("locBlock").value.trim(),
                description: f("locDescription").value.trim()
            };

            if (!body.name) {
                CP.toast("Please enter the location name.", "error");
                return;
            }

            try {
                if (editingId) {
                    await CP.put("/directory/" + editingId, body);
                    CP.toast("Location updated.", "success");
                } else {
                    await CP.post("/directory", body);
                    CP.toast("Location added.", "success");
                }
                closeForm();
                await load();
            } catch (error) {
                CP.toast(error.message, "error");
            }

        });

        grid.addEventListener("click", async function (event) {

            const editId = event.target.dataset.edit;
            const deleteId = event.target.dataset.delete;

            if (editId) {
                openForm(locations.find(l => String(l.id) === editId));
            }

            if (deleteId) {
                const item = locations.find(l => String(l.id) === deleteId);
                if (confirm('Delete "' + item.name + '" from the campus directory?')) {
                    try {
                        await CP.del("/directory/" + deleteId);
                        CP.toast("Location deleted.", "success");
                        await load();
                    } catch (error) {
                        CP.toast(error.message, "error");
                    }
                }
            }

        });

    }

    await load();

});
