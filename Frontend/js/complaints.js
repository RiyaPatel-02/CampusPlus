/* =====================================================
   CAMPUSPLUS COMPLAINT SYSTEM
   ===================================================== */


/* ================= CAMPUS LOCATIONS ================= */

/* ================= DEPARTMENTS ================= */

const DEPARTMENTS = [
    { value: "CE", label: "Computer Engineering" },
    { value: "CSE(DS)", label: "CSE (Data Science)" },
    { value: "Electrical", label: "Electrical Engineering" },
    { value: "Mechanical", label: "Mechanical Engineering" },
    { value: "EnTC", label: "Electronics & Telecommunication" },
    { value: "Civil", label: "Civil Engineering" },
    { value: "AIDS", label: "Artificial Intelligence & Data Science" },
    { value: "AIML", label: "Artificial Intelligence & Machine Learning" },
    { value: "IT", label: "Information Technology" }
];

/* Lab complaint types depend on the department group */
const COMPUTER_LAB_DEPARTMENTS = ["CE", "CSE(DS)", "AIML", "AIDS", "IT"];

/* Classrooms on the Main Building first floor have no department of their own,
   so they are shown to these departments. Change this list if needed. */
const SHARED_CLASSROOM_DEPARTMENTS = ["CE", "CSE(DS)", "AIDS", "AIML", "Mechanical"];


/* ================= LABS =================
   lab(name, departments, building, floor, departmentLabel) */

function lab(name, departments, building, floor, label) {
    return { name, departments, building, floor, department: label || departments[0], block: "" };
}

const MB = "Main Building";
const CB = "Civil Building";

const labLocations = [

    /* Main Building - Ground Floor - Mechanical */
    lab("F.E.-1 Chemistry Lab", ["Mechanical"], MB, "Ground Floor"),
    lab("Mech Lab-1", ["Mechanical"], MB, "Ground Floor"),
    lab("Mech Lab-2", ["Mechanical"], MB, "Ground Floor"),
    lab("Mech Lab-3", ["Mechanical"], MB, "Ground Floor"),
    lab("Mech Lab-4", ["Mechanical"], MB, "Ground Floor"),
    lab("Mech Lab-6", ["Mechanical"], MB, "Ground Floor"),

    /* Main Building - First Floor - Computer Engineering */
    lab("DS-L1 (CSE (DS) CL-3)", ["CSE(DS)"], MB, "First Floor"),
    lab("DS-L2 (CSE (DS) CL-4)", ["CSE(DS)"], MB, "First Floor"),
    lab("CE-L11 (CSE (DS) CL-5)", ["CSE(DS)"], MB, "First Floor"),
    lab("Computer Centre (CC Lab)", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L10", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L09", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L08 & CE-L07", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L06 & CE-L05", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L04", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L03", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L02", ["CE", "AIML"], MB, "First Floor", "CE"),
    lab("CE-L01", ["CE", "AIML"], MB, "First Floor", "CE"),

    /* Main Building - Second Floor - E&TC */
    lab("EL-1", ["EnTC"], MB, "Second Floor"),
    lab("EL-2", ["EnTC"], MB, "Second Floor"),
    lab("EL-3", ["EnTC"], MB, "Second Floor"),
    lab("EL-4", ["EnTC"], MB, "Second Floor"),
    lab("EL-5", ["EnTC"], MB, "Second Floor"),
    lab("Project Lab", ["EnTC"], MB, "Second Floor"),
    lab("Language Lab", ["EnTC"], MB, "Second Floor"),

    /* Civil Building - 3rd Floor - IT and AIDS */
    lab("Electrical Laboratory 6 / CEL-L13", ["IT", "AIDS"], CB, "Third Floor", "IT & AIDS"),
    lab("F.E. Physics Lab (F.Y.)", ["IT", "AIDS"], CB, "Third Floor", "IT & AIDS"),
    lab("Mechanical Lab", ["IT", "AIDS"], CB, "Third Floor", "IT & AIDS"),

    /* Civil Building - 2nd Floor - Electrical */
    lab("EL-L6", ["Electrical"], CB, "Second Floor"),
    lab("EL-L5", ["Electrical"], CB, "Second Floor"),
    lab("EL-L4", ["Electrical"], CB, "Second Floor"),
    lab("EL-L3", ["Electrical"], CB, "Second Floor"),

    /* Civil Building - 1st Floor - Civil */
    lab("CV L-7", ["Civil"], CB, "First Floor"),
    lab("CV L-6", ["Civil"], CB, "First Floor"),
    lab("Mechanics Lab (F.Y.)", ["Civil"], CB, "First Floor"),
    lab("MCA Lab-2 / CL-6", ["Civil"], CB, "First Floor"),

    /* Civil Building - Ground Floor - Civil */
    lab("CV L-5", ["Civil"], CB, "Ground Floor"),
    lab("CV L-4", ["Civil"], CB, "Ground Floor"),
    lab("CV L-3", ["Civil"], CB, "Ground Floor"),
    lab("CV L-2", ["Civil"], CB, "Ground Floor")

];


/* ================= CLASSROOMS =================
   room(name, block, departments, building, floor, departmentLabel) */

function room(name, block, departments, building, floor, label) {
    return { name, block: block ? "Block " + block : "", departments, building, floor,
             department: label || departments[0] };
}

const SHARED = SHARED_CLASSROOM_DEPARTMENTS;

const classroomLocations = [

    /* Main Building - Second Floor - E&TC */
    room("Classroom 85", "23", ["EnTC"], MB, "Second Floor"),
    room("Classroom 86", "22", ["EnTC"], MB, "Second Floor"),
    room("Classroom 87", "21", ["EnTC"], MB, "Second Floor"),
    room("Classroom 88", "20", ["EnTC"], MB, "Second Floor"),
    room("Classroom 89", "19", ["EnTC"], MB, "Second Floor"),
    room("Classroom 90", "18", ["EnTC"], MB, "Second Floor"),
    room("Classroom 91", "17", ["EnTC"], MB, "Second Floor"),
    room("Classroom 92", "16", ["EnTC"], MB, "Second Floor"),
    room("Faculty Room 82", "28", ["EnTC"], MB, "Second Floor"),

    /* E&TC Department office */
    room("Classroom 95", "24", ["EnTC"], MB, "Second Floor"),
    room("Classroom 96", "25", ["EnTC"], MB, "Second Floor"),
    room("Classroom 97 (99)", "26", ["EnTC"], MB, "Second Floor"),
    room("Classroom 98 (100)", "27", ["EnTC"], MB, "Second Floor"),

    /* Main Building - First Floor (shared) */
    room("Classroom 67", "03", SHARED, MB, "First Floor", "Common"),
    room("Classroom 68", "04", SHARED, MB, "First Floor", "Common"),
    room("Classroom 69", "05", SHARED, MB, "First Floor", "Common"),
    room("Classroom 70", "06", SHARED, MB, "First Floor", "Common"),
    room("Classroom 71", "07", SHARED, MB, "First Floor", "Common"),
    room("Classroom 72", "08", SHARED, MB, "First Floor", "Common"),
    room("Classroom 73", "09", SHARED, MB, "First Floor", "Common"),
    room("Classroom 74", "10", SHARED, MB, "First Floor", "Common"),
    room("HOD Room", "", SHARED, MB, "First Floor", "Common"),
    room("Drawing Hall", "", SHARED, MB, "First Floor", "Common"),
    room("Faculty Room (First Floor)", "15", SHARED, MB, "First Floor", "Common"),
    room("Classroom 63", "11", SHARED, MB, "First Floor", "Common"),
    room("Classroom 62", "12", SHARED, MB, "First Floor", "Common"),
    room("Classroom 59", "13", SHARED, MB, "First Floor", "Common"),
    room("Classroom 58", "14", SHARED, MB, "First Floor", "Common"),

    /* Civil Building - Civil Engineering - 1st Floor */
    room("Classroom 128", "29", ["Civil"], CB, "First Floor"),
    room("Classroom 129", "30", ["Civil"], CB, "First Floor"),
    room("Classroom 130", "31", ["Civil"], CB, "First Floor"),

    /* Civil Building - Electrical Engineering - 2nd Floor */
    room("Classroom 33 (145)", "32", ["Electrical"], CB, "Second Floor"),
    room("Classroom 32 (146)", "33", ["Electrical"], CB, "Second Floor"),
    room("Classroom 31 (147)", "34", ["Electrical"], CB, "Second Floor"),

    /* Civil Building - Information Technology - 3rd Floor */
    room("Classroom 1 (144)", "35", ["IT"], CB, "Third Floor"),
    room("Classroom 2", "32", ["IT"], CB, "Third Floor")

];


/* ================= WATER COOLER / AUDITORIUM / OTHER (building -> floor) ================= */

const WATER_COOLER_FLOORS = {
    "Main Building": ["Ground Floor", "First Floor", "Second Floor"],
    "Civil Building": ["First Floor", "Third Floor"]
};

const GENERAL_FLOORS = {
    "Main Building": ["Ground Floor", "First Floor", "Second Floor"],
    "Civil Building": ["Ground Floor", "First Floor", "Second Floor", "Third Floor"]
};

/* kept for the campus directory data */
const AUDITORIUM = { building: "Main Building", floor: "Second Floor" };

const otherLocations = [
    { name: "Auditorium Hall", department: "", building: AUDITORIUM.building, floor: AUDITORIUM.floor, block: "" }
];


/* ================= COMPLAINT TYPES ================= */

function issue(name, description) {
    return { name, description: description || "Select this issue" };
}

const ISSUE_TYPES = {

    "Lab - Computer": [
        issue("Defective PC"),
        issue("Projector issues"),
        issue("PC not available"),
        issue("Insufficient chairs"),
        issue("Ethernet issues"),
        issue("Other")
    ],

    "Lab - Technical": [
        issue("Components missing"),
        issue("Power issue"),
        issue("Defective components"),
        issue("Projector issue"),
        issue("Chair issues"),
        issue("Other")
    ],

    "Classroom": [
        issue("Smart board issue"),
        issue("Defective fan"),
        issue("Defective light"),
        issue("Defective AC"),
        issue("Insufficient benches"),
        issue("Other")
    ],

    "Water Cooler": [
        issue("Unavailability of water supply", "No water is coming from the cooler"),
        issue("Unpurified water", "Water looks, smells or tastes unclean"),
        issue("Lack of chilled water", "Water comes out but is not cold"),
        issue("Other", "Any other water cooler problem")
    ],

    "Auditorium Hall": [
        issue("Defective AC"),
        issue("Projector issues"),
        issue("Defective light"),
        issue("Broken chairs"),
        issue("Other")
    ],

    "Other": [
        issue("Electrical Issue"),
        issue("Cleanliness Issue"),
        issue("Furniture Issue"),
        issue("Internet / Wi-Fi Issue"),
        issue("Other Campus Issue")
    ]

};


/* ================= STORAGE ================= */

const STORAGE_KEY = "campusPlusComplaints";


/* ================= SAMPLE COMPLAINTS ================= */

const sampleComplaints = [

    {
        id: "CP1001",
        subject: "Computer not working",
        category: "Lab",
        issue: "Defective PC",
        location: "CE-L01",
        department: "CE",
        description: "The computer is not switching on.",
        status: "Pending",
        date: "2026-09-10",
        adminRemark: ""
    },

    {
        id: "CP0998",
        subject: "Fan problem",
        category: "Classroom",
        issue: "Fan Problem",
        location: "Classroom 85",
        department: "EnTC",
        description: "The ceiling fan is not working properly.",
        status: "Resolved",
        date: "2026-09-08",
        adminRemark: "Fan repaired."
    }

];


/* ================= COMPLAINT DATA (from the CampusPlus backend) ================= */

let complaintCache = [];

function getComplaints() {

    return complaintCache;

}

function saveComplaints() {

    /* complaints are now saved by the backend */

}

async function loadComplaintData() {

    const isAdmin = window.location.pathname.includes("/admin/");

    try {

        complaintCache = await CP.get(
            isAdmin ? "/complaints/admin/all" : "/complaints/my"
        );

    } catch (error) {

        complaintCache = [];

        CP.toast(error.message, "error");

    }

}


/* ================= LOCATION FUNCTIONS ================= */

/* =========================================================
   SUBMIT COMPLAINT FORM
   Category -> Department (or Building) -> Location (or Floor)
   -> Complaint type
   ========================================================= */

function fieldValue(id) {

    const element = document.getElementById(id);

    return element ? element.value : "";

}


function usesDepartment(category) {

    return category === "Lab" || category === "Classroom";

}


function sortByName(list) {

    return list.slice().sort(function (a, b) {

        return a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: "base"
        });

    });

}


function fillSelect(select, placeholder, items, disabled) {

    select.innerHTML = "";

    select.appendChild(new Option(placeholder, ""));

    items.forEach(function (item) {

        const option = new Option(item.text, item.value);

        if (item.details) {
            option.dataset.details = item.details;
        }

        select.appendChild(option);

    });

    select.disabled = Boolean(disabled);

}


/* Step 1 - the category changed */

function updateCategoryFields() {

    const category = fieldValue("complaintCategory");

    const first = document.getElementById("department");
    const second = document.getElementById("location");
    const detailsGroup = document.getElementById("locationDetailsGroup");
    const details = document.getElementById("locationDetails");

    if (!first || !second) {
        return;
    }

    if (details) {
        details.value = "";
    }

    if (!category) {

        setFieldLabel("departmentLabel", "Department");
        setFieldLabel("locationLabel", "Location");

        fillSelect(first, "Select Category First", [], true);
        fillSelect(second, "Select Category First", [], true);

        if (detailsGroup) { detailsGroup.style.display = "none"; }

    } else if (usesDepartment(category)) {

        setFieldLabel("departmentLabel", "Department");
        setFieldLabel("locationLabel", category === "Lab" ? "Lab" : "Classroom");

        fillSelect(
            first,
            "Select Department",
            DEPARTMENTS.map(function (d) {
                return { value: d.value, text: d.label };
            }),
            false
        );

        fillSelect(second, "Select Department First", [], true);

        if (detailsGroup) { detailsGroup.style.display = ""; }

    } else if (category === "Auditorium Hall") {

        /* There is only one auditorium: Main Building, Second Floor */

        setFieldLabel("departmentLabel", "Building");
        setFieldLabel("locationLabel", "Floor");

        fillSelect(first, "Select Building",
            [{ value: AUDITORIUM.building, text: AUDITORIUM.building }], true);

        fillSelect(second, "Select Floor",
            [{ value: AUDITORIUM.floor, text: AUDITORIUM.floor }], true);

        first.value = AUDITORIUM.building;
        second.value = AUDITORIUM.floor;

        if (detailsGroup) { detailsGroup.style.display = "none"; }

    } else {

        setFieldLabel("departmentLabel", "Building");
        setFieldLabel("locationLabel", "Floor");

        fillSelect(
            first,
            "Select Building",
            Object.keys(getFloorMap(category)).map(function (building) {
                return { value: building, text: building };
            }),
            false
        );

        fillSelect(second, "Select Building First", [], true);

        if (detailsGroup) { detailsGroup.style.display = "none"; }

    }

    populateIssueCards();

}


function setFieldLabel(id, text) {

    const label = document.getElementById(id);

    if (label) {
        label.textContent = text;
    }

}


function getFloorMap(category) {

    return category === "Water Cooler" ? WATER_COOLER_FLOORS : GENERAL_FLOORS;

}


/* Step 2 - the department (or building) changed */

function updateLocationOptions() {

    const category = fieldValue("complaintCategory");
    const choice = fieldValue("department");

    const second = document.getElementById("location");
    const details = document.getElementById("locationDetails");

    if (!second) {
        return;
    }

    if (details) {
        details.value = "";
    }

    if (!choice) {

        fillSelect(second, "Select " +
            (usesDepartment(category) ? "Department" : "Building") + " First", [], true);

    } else if (usesDepartment(category)) {

        const source = category === "Lab" ? labLocations : classroomLocations;

        const matches = sortByName(
            source.filter(function (item) {
                return item.departments.includes(choice);
            })
        );

        fillSelect(
            second,
            matches.length ? "Select " + (category === "Lab" ? "Lab" : "Classroom")
                           : "No locations listed for this department",
            matches.map(function (item) {
                return {
                    value: item.name,
                    text: item.block ? item.name + " (" + item.block + ")" : item.name,
                    details: [item.building, item.floor, item.block]
                        .filter(Boolean).join("  •  ")
                };
            }),
            matches.length === 0
        );

    } else {

        const floors = getFloorMap(category)[choice] || [];

        fillSelect(
            second,
            "Select Floor",
            floors.map(function (floor) {
                return { value: floor, text: floor };
            }),
            false
        );

    }

    populateIssueCards();

}


/* Step 3 - the location changed: show its details */

function updateLocationDetails() {

    const second = document.getElementById("location");
    const details = document.getElementById("locationDetails");

    if (!second || !details) {
        return;
    }

    const option = second.options[second.selectedIndex];

    details.value = option && option.dataset.details ? option.dataset.details : "";

}


/* ================= ISSUE CARDS ================= */

function getIssueList(category, choice) {

    if (!category) {
        return [];
    }

    if (category === "Lab") {

        if (!choice) {
            return null;
        }

        return COMPUTER_LAB_DEPARTMENTS.includes(choice)
            ? ISSUE_TYPES["Lab - Computer"]
            : ISSUE_TYPES["Lab - Technical"];

    }

    return ISSUE_TYPES[category] || [];

}


function populateIssueCards() {

    const issueContainer = document.getElementById("issueCards");

    const selectedIssue = document.getElementById("selectedIssue");

    if (!issueContainer) {
        return;
    }

    issueContainer.innerHTML = "";

    if (selectedIssue) {
        selectedIssue.value = "";
    }

    const issues = getIssueList(
        fieldValue("complaintCategory"),
        fieldValue("department")
    );

    if (issues === null) {

        issueContainer.innerHTML =
            '<p class="section-description">Select a department to see the complaint types.</p>';

        return;

    }

    issues.forEach(function (item) {

        const card = document.createElement("div");

        card.className = "issue-card";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const text = document.createElement("p");
        text.textContent = item.description;

        card.appendChild(title);
        card.appendChild(text);

        card.addEventListener("click", function () {

            issueContainer.querySelectorAll(".issue-card").forEach(function (other) {
                other.classList.remove("selected");
            });

            card.classList.add("selected");

            if (selectedIssue) {
                selectedIssue.value = item.name;
            }

        });

        issueContainer.appendChild(card);

    });

}


function setupComplaintFormFields() {

    const category = document.getElementById("complaintCategory");

    if (!category || !document.getElementById("complaintForm")) {
        return;
    }

    category.addEventListener("change", updateCategoryFields);

    document.getElementById("department")
        .addEventListener("change", updateLocationOptions);

    document.getElementById("location")
        .addEventListener("change", updateLocationDetails);

    updateCategoryFields();

}


/* ================= CHARACTER COUNTER ================= */

function setupCharacterCounter() {

    const description =
        document.getElementById("description");

    const counter =
        document.getElementById("characterCount");

    if (!description || !counter) {
        return;
    }

    description.addEventListener(
        "input",
        function () {

            counter.textContent =
                description.value.length;

        }
    );

}


/* ================= SUBMIT COMPLAINT ================= */

function setupComplaintForm() {

    const form = document.getElementById("complaintForm");

    if (!form) {
        return;
    }

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const category = fieldValue("complaintCategory");
        const first = fieldValue("department");      /* department, or building */
        const second = fieldValue("location");       /* location, or floor */
        const issueName = fieldValue("selectedIssue");
        const subject = fieldValue("complaintSubject").trim();
        const description = fieldValue("description").trim();
        const imageInput = document.getElementById("complaintImage");

        if (!category) {
            alert("Please select the complaint category.");
            return;
        }

        if (!first || !second) {
            alert(usesDepartment(category)
                ? "Please select the department and the location."
                : "Please select the building and the floor.");
            return;
        }

        if (!issueName) {
            alert("Please select the complaint type.");
            return;
        }

        if (!subject || !description) {
            alert("Please fill in all required complaint details.");
            return;
        }

        if (description.length > 300) {
            alert("Description cannot exceed 300 characters.");
            return;
        }

        let location = second;
        let department = first;

        if (!usesDepartment(category)) {

            const prefix = category === "Other" ? "Other Location" : category;

            location = prefix + " - " + first + ", " + second;
            department = "";

        }

        const data = new FormData();
        data.append("category", category);
        data.append("issue", issueName);
        data.append("subject", subject);
        data.append("location", location);
        data.append("department", department);
        data.append("description", description);

        if (imageInput && imageInput.files.length > 0) {
            data.append("image", imageInput.files[0]);
        }

        const submitButton = form.querySelector("button[type='submit']");

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {

            const result = await CP.postForm("/complaints", data);

            alert("Complaint submitted successfully.\nComplaint ID: " + result.id);

            window.location.href = "my-complaints.html";

        } catch (error) {

            alert(error.message);

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });

}


/* ================= GENERATE ID ================= */

function generateComplaintId(complaints) {

    let highestNumber = 1000;

    complaints.forEach(
        complaint => {

            const number =
                parseInt(
                    complaint.id.replace(
                        "CP",
                        ""
                    )
                );

            if (
                !isNaN(number) &&
                number > highestNumber
            ) {
                highestNumber = number;
            }

        }
    );

    return `CP${highestNumber + 1}`;

}


/* ================= STUDENT COMPLAINT LIST ================= */

function loadMyComplaints() {

    const container =
        document.getElementById(
            "myComplaintsList"
        );

    if (!container) {
        return;
    }

    const complaints =
        getComplaints();

    container.innerHTML = "";


    if (complaints.length === 0) {

        container.innerHTML = `
            <div class="empty-message">
                No complaints submitted yet.
            </div>
        `;

        return;
    }


    complaints.forEach(
        complaint => {

            const item =
                document.createElement("div");

            item.className =
                "my-complaint-item";


            item.innerHTML = `

                <div class="my-complaint-top">

                    <div>

                        <div class="my-complaint-id">
                            ${CP.esc(complaint.id)}
                        </div>

                        <h3>
                            ${CP.esc(complaint.subject)}
                        </h3>

                        <div class="my-complaint-location">
                            ${CP.esc(complaint.location)}
                            ${complaint.department
                                ? " • " + CP.esc(complaint.department)
                                : ""}
                        </div>

                    </div>

                    <span class="status ${getStatusClass(complaint.status)}">
                        ${CP.esc(complaint.status)}
                    </span>

                </div>


                <p class="my-complaint-description">
                    ${CP.esc(complaint.description)}
                </p>


                <a
                    href="complaint-details.html?id=${CP.esc(complaint.id)}"
                    class="details-link"
                >
                    View Details
                </a>

            `;


            container.appendChild(item);

        }
    );

}


/* ================= RECENT COMPLAINTS ================= */

function loadRecentComplaints() {

    const container =
        document.getElementById(
            "recentComplaints"
        );

    if (!container) {
        return;
    }

    const complaints =
        getComplaints()
            .slice(0, 4);

    container.innerHTML = "";


    if (complaints.length === 0) {

        container.innerHTML = `
            <div class="empty-message">
                No recent complaints.
            </div>
        `;

        return;

    }


    complaints.forEach(
        complaint => {

            const row =
                document.createElement("div");

            row.className =
                "complaint-row";


            row.innerHTML = `

                <div class="complaint-info">

                    <strong>
                        ${CP.esc(complaint.subject)}
                    </strong>

                    <span>
                        ${CP.esc(complaint.location)}
                    </span>

                </div>


                <span class="status ${getStatusClass(complaint.status)}">
                    ${CP.esc(complaint.status)}
                </span>

            `;


            container.appendChild(row);

        }
    );

}


/* ================= ADMIN COMPLAINTS ================= */

function loadAdminComplaints() {

    const container =
        document.getElementById(
            "adminComplaintsList"
        );

    if (!container) {
        return;
    }

    const complaints =
        getComplaints();

    const statusFilter =
        document.getElementById(
            "statusFilter"
        )?.value || "all";

    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        )?.value || "all";

    const locationFilter =
        document.getElementById(
            "adminLocationFilter"
        )?.value || "all";

    const dateFilter =
        document.getElementById(
            "dateFilter"
        )?.value || "";


    const filtered =
        complaints.filter(
            complaint => {

                const statusMatch =
                    statusFilter === "all" ||
                    complaint.status === statusFilter;

                const categoryMatch =
                    categoryFilter === "all" ||
                    complaint.category === categoryFilter;

                const locationMatch =
                    locationFilter === "all" ||
                    complaint.location === locationFilter;

                const dateMatch =
                    !dateFilter ||
                    complaint.date === dateFilter;

                return (
                    statusMatch &&
                    categoryMatch &&
                    locationMatch &&
                    dateMatch
                );

            }
        );


    container.innerHTML = "";


    const count =
        document.getElementById(
            "complaintCount"
        );

    if (count) {

        count.textContent =
            `${filtered.length} Complaint${filtered.length !== 1 ? "s" : ""}`;

    }


    if (filtered.length === 0) {

        container.innerHTML = `
            <div class="empty-message">
                No complaints found.
            </div>
        `;

        return;

    }


    filtered.forEach(
        complaint => {

            const row =
                document.createElement("div");

            row.className =
                "complaint-row";


            row.innerHTML = `

                <div class="complaint-info">

                    <strong>
                        ${CP.esc(complaint.subject)}
                    </strong>

                    <span>
                        ${CP.esc(complaint.id)}
                        •
                        ${CP.esc(complaint.location)}
                        •
                        ${CP.esc(complaint.date)}
                    </span>

                </div>


                <span class="status ${getStatusClass(complaint.status)}">
                    ${CP.esc(complaint.status)}
                </span>


                <a
                    href="complaint-details.html?id=${CP.esc(complaint.id)}"
                    class="details-link"
                >
                    View Details
                </a>

            `;


            container.appendChild(row);

        }
    );

}


/* ================= ADMIN LOCATION FILTER ================= */

function populateAdminLocationFilter() {

    const select =
        document.getElementById(
            "adminLocationFilter"
        );

    if (!select) {
        return;
    }

    const complaints =
        getComplaints();

    const locations =
        [
            ...new Set(
                complaints.map(
                    complaint =>
                        complaint.location
                )
            )
        ];


    locations.forEach(
        location => {

            const option =
                document.createElement("option");

            option.value = location;

            option.textContent = location;

            select.appendChild(option);

        }
    );

}


/* ================= DETAILS PAGE ================= */

function loadComplaintDetails() {

    const container =
        document.getElementById(
            "complaintDetails"
        );

    if (!container) {
        return;
    }


    const params =
        new URLSearchParams(
            window.location.search
        );

    const id =
        params.get("id");


    const complaints =
        getComplaints();

    const complaint =
        complaints.find(
            item => item.id === id
        );


    if (!complaint) {

        container.innerHTML = `
            <div class="empty-message">
                Complaint not found.
            </div>
        `;

        return;

    }


    container.innerHTML = `

        <div class="detail-header">

            <div>

                <h2>
                    ${CP.esc(complaint.subject)}
                </h2>

                <div class="complaint-id">
                    Complaint ID: ${CP.esc(complaint.id)}
                </div>

            </div>

            <span class="status ${getStatusClass(complaint.status)}">
                ${CP.esc(complaint.status)}
            </span>

        </div>


        <div class="details-grid">

            <div class="detail-item">

                <label>
                    Category
                </label>

                <strong>
                    ${CP.esc(complaint.category)}
                </strong>

            </div>


            <div class="detail-item">

                <label>
                    Issue
                </label>

                <strong>
                    ${CP.esc(complaint.issue)}
                </strong>

            </div>


            <div class="detail-item">

                <label>
                    Location
                </label>

                <strong>
                    ${CP.esc(complaint.location)}
                </strong>

            </div>


            <div class="detail-item">

                <label>
                    Department
                </label>

                <strong>
                    ${CP.esc(complaint.department || "Not Applicable")}
                </strong>

            </div>


            ${complaint.student ? `
            <div class="detail-item">

                <label>
                    Submitted By
                </label>

                <strong>
                    ${CP.esc(complaint.student)} (${CP.esc(complaint.prn)})
                </strong>

            </div>` : ""}

            <div class="detail-item">

                <label>
                    Date Submitted
                </label>

                <strong>
                    ${CP.esc(complaint.date)}
                </strong>

            </div>


            <div class="detail-item">

                <label>
                    Admin Remark
                </label>

                <strong>
                    ${CP.esc(complaint.adminRemark || "No remark yet")}
                </strong>

            </div>


            <div class="detail-item detail-description">

                <label>
                    Description
                </label>

                <p>
                    ${CP.esc(complaint.description)}
                </p>

                ${complaint.image ? `<p><a href="${CP.FILES}${CP.esc(complaint.image)}" target="_blank" rel="noopener">View attached photo</a></p>` : ""}

            </div>

        </div>

    `;


    if (document.getElementById("adminActions")) {


        setupAdminActions(complaint);


    }

}


/* ================= ADMIN ACTIONS ================= */

function setupAdminActions(complaint) {

    const validateBtn =
        document.getElementById(
            "validateBtn"
        );

    const rejectBtn =
        document.getElementById(
            "rejectBtn"
        );

    const resolveBtn =
        document.getElementById(
            "resolveBtn"
        );

    const remarkInput =
        document.getElementById(
            "adminRemark"
        );


    if (validateBtn) {

        validateBtn.addEventListener(
            "click",
            function () {

                updateComplaintStatus(
                    complaint.id,
                    "In Progress",
                    remarkInput.value ||
                    "Complaint validated and forwarded for action."
                );

            }
        );

    }


    if (rejectBtn) {

        rejectBtn.addEventListener(
            "click",
            function () {

                updateComplaintStatus(
                    complaint.id,
                    "Rejected",
                    remarkInput.value ||
                    "Complaint rejected by administrator."
                );

            }
        );

    }


    if (resolveBtn) {

        resolveBtn.addEventListener(
            "click",
            function () {

                updateComplaintStatus(
                    complaint.id,
                    "Resolved",
                    remarkInput.value ||
                    "Complaint has been resolved."
                );

            }
        );

    }

}


/* ================= UPDATE STATUS ================= */

async function updateComplaintStatus(complaintId, status, remark) {

    try {

        await CP.put(
            "/complaints/admin/" + encodeURIComponent(complaintId) + "/status",
            { status: status, admin_remark: remark }
        );

        alert("Complaint " + complaintId + " is now " + status + ".");

        window.location.reload();

    } catch (error) {

        alert(error.message);

    }

}


/* ================= STATUS SUMMARY CARDS =================
   Counts every status separately, so changing a complaint to
   "In Progress" only moves it into the In Progress card. */

function updateStatusCards() {

    const counts = {
        "Pending": 0,
        "In Progress": 0,
        "Resolved": 0,
        "Rejected": 0
    };

    getComplaints().forEach(function (complaint) {

        if (counts.hasOwnProperty(complaint.status)) {

            counts[complaint.status]++;

        }

    });

    const cards = [
        ["pending-number", "Pending"],
        ["progress-number", "In Progress"],
        ["resolved-number", "Resolved"],
        ["rejected-number", "Rejected"]
    ];

    cards.forEach(function (card) {

        document.querySelectorAll("." + card[0]).forEach(function (element) {

            element.textContent = String(counts[card[1]]).padStart(2, "0");

        });

    });

}


/* ================= STATUS CLASS ================= */

function getStatusClass(status) {

    if (status === "Pending") {
        return "status-pending";
    }

    if (status === "In Progress") {
        return "status-progress";
    }

    if (status === "Resolved") {
        return "status-resolved";
    }

    if (status === "Rejected") {
        return "status-rejected";
    }

    return "";

}


/* ================= EVENT LISTENERS ================= */

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        await loadComplaintData();

        updateStatusCards();



        /* Submit Complaint form: category -> department -> location */

        setupComplaintFormFields();


        setupCharacterCounter();

        setupComplaintForm();


        /* Student Complaints */

        loadRecentComplaints();

        loadMyComplaints();


        /* Admin */

        populateAdminLocationFilter();

        loadAdminComplaints();


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );

        const categoryFilter =
            document.getElementById(
                "categoryFilter"
            );

        const locationFilter =
            document.getElementById(
                "adminLocationFilter"
            );

        const dateFilter =
            document.getElementById(
                "dateFilter"
            );


        if (statusFilter) {

            statusFilter.addEventListener(
                "change",
                loadAdminComplaints
            );

        }


        if (categoryFilter) {

            categoryFilter.addEventListener(
                "change",
                loadAdminComplaints
            );

        }


        if (locationFilter) {

            locationFilter.addEventListener(
                "change",
                loadAdminComplaints
            );

        }


        if (dateFilter) {

            dateFilter.addEventListener(
                "change",
                loadAdminComplaints
            );

        }


        /* Complaint Details */

        loadComplaintDetails();

    }
);