const API_URL = "https://job-application-tracker-qx1m.onrender.com/api/applications";
let applications = [];
let editingId = null;

// ===============================
// SHOW ADD APPLICATION FORM
// ===============================

function showForm() {
    const form = document.getElementById("applicationForm");

    document.getElementById("jobForm").reset();

    editingId = null;

    form.style.display = "block";
    form.querySelector("h2").textContent = "Add Job Application";
    form.querySelector('button[type="submit"]').textContent =
        "Add Application";

    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ===============================
// ADD / UPDATE APPLICATION
// ===============================

document.getElementById("jobForm").addEventListener(
    "submit",
    async function (event) {
        event.preventDefault();

        const application = {
            company: document.getElementById("company").value.trim(),
            role: document.getElementById("role").value.trim(),
            location: document.getElementById("location").value.trim(),
            salary: document.getElementById("salary").value.trim(),
            status: document.getElementById("status").value
        };

        if (
            !application.company ||
            !application.role ||
            !application.location
        ) {
            alert("Please fill in all required fields.");
            return;
        }

        try {
            let response;

            if (editingId === null) {
                response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(application)
                });
            } else {
                response = await fetch(`${API_URL}/${editingId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(application)
                });
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to save application."
                );
            }

            const wasEditing = editingId !== null;

            alert(
                data.message ||
                (wasEditing
                    ? "Application updated successfully!"
                    : "Application added successfully!")
            );

            // IMPORTANT:
            // Reset the form but keep it visible.
            editingId = null;

            document.getElementById("jobForm").reset();

            const form = document.getElementById("applicationForm");

            form.style.display = "block";
            form.querySelector("h2").textContent =
                "Add Job Application";

            form.querySelector('button[type="submit"]').textContent =
                "Add Application";

            // Refresh application cards.
            await loadApplications();

        } catch (error) {
            console.error("Save Error:", error);
            alert("Failed to save application: " + error.message);
        }
    }
);

// ===============================
// DISPLAY APPLICATION CARDS
// ===============================

function displayApplications(data = applications) {
    const list = document.getElementById("applicationList");

    list.innerHTML = "";

    if (data.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <h3>No applications found</h3>
                <p>Start tracking your job applications by adding one.</p>
            </div>
        `;

        updateStats();
        return;
    }

    data.forEach(function (app) {
        const div = document.createElement("div");
        div.className = "application-card";

        const heading = document.createElement("h3");
        heading.textContent = app.company;

        const role = document.createElement("p");
        role.innerHTML = "<strong>Role:</strong> ";
        role.append(document.createTextNode(app.role));

        const location = document.createElement("p");
        location.innerHTML = "<strong>Location:</strong> ";
        location.append(document.createTextNode(app.location));

        const salary = document.createElement("p");
        salary.innerHTML = "<strong>Salary:</strong> ";
        salary.append(
            document.createTextNode(app.salary || "Not specified")
        );

        const status = document.createElement("p");
        status.innerHTML = "<strong>Status:</strong> ";

        const badge = document.createElement("span");

        badge.className =
            "status-badge status-" +
            app.status.toLowerCase().replace(/\s+/g, "-");

        badge.textContent = app.status;
        status.appendChild(badge);

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editApplication(app._id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteApplication(app._id);
        });

        div.append(
            heading,
            role,
            location,
            salary,
            status,
            editButton,
            deleteButton
        );

        list.appendChild(div);
    });

    updateStats();
}

// ===============================
// UPDATE DASHBOARD STATISTICS
// ===============================

function updateStats() {
    document.getElementById("totalApplications").innerText =
        applications.length;

    document.getElementById("interviews").innerText =
        applications.filter(app => app.status === "Interview").length;

    document.getElementById("selected").innerText =
        applications.filter(app => app.status === "Selected").length;

    document.getElementById("rejected").innerText =
        applications.filter(app => app.status === "Rejected").length;
}

// ===============================
// DELETE APPLICATION
// ===============================

async function deleteApplication(id) {
    if (!confirm("Are you sure you want to delete this application?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to delete application."
            );
        }

        alert(data.message || "Application deleted successfully!");

        await loadApplications();

    } catch (error) {
        console.error("Delete Error:", error);
        alert("Failed to delete application: " + error.message);
    }
}

// ===============================
// EDIT APPLICATION
// ===============================

function editApplication(id) {
    const app = applications.find(
        application => application._id === id
    );

    if (!app) {
        alert("Application not found.");
        return;
    }

    document.getElementById("company").value = app.company;
    document.getElementById("role").value = app.role;
    document.getElementById("location").value = app.location;
    document.getElementById("salary").value = app.salary || "";
    document.getElementById("status").value = app.status;

    editingId = id;

    const form = document.getElementById("applicationForm");

    form.style.display = "block";

    form.querySelector("h2").textContent = "Edit Job Application";

    form.querySelector('button[type="submit"]').textContent =
        "Update Application";

    form.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ===============================
// SEARCH AND FILTER
// ===============================

function filterApplications() {
    const searchText = document
        .getElementById("searchInput")
        .value
        .toLowerCase()
        .trim();

    const selectedStatus = document
        .getElementById("statusFilter")
        .value;

    const filteredApplications = applications.filter(function (app) {
        const matchesSearch =
            app.company.toLowerCase().includes(searchText) ||
            app.role.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            app.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    displayApplications(filteredApplications);
}

document.getElementById("searchInput").addEventListener(
    "input",
    filterApplications
);

document.getElementById("statusFilter").addEventListener(
    "change",
    filterApplications
);

// ===============================
// LOAD APPLICATIONS FROM BACKEND
// ===============================

async function loadApplications() {
    try {
        const response = await fetch(API_URL);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to load applications."
            );
        }

        applications = data;

        displayApplications();

    } catch (error) {
        console.error("Load Error:", error);

        document.getElementById("applicationList").innerHTML = `
            <div class="empty-state">
                <h3>Unable to load applications</h3>
                <p>Check whether your backend is running.</p>
            </div>
        `;
    }
}

// ===============================
// INITIALIZE APPLICATION
// ===============================

loadApplications();