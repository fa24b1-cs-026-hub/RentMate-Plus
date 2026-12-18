
const role = localStorage.getItem("rentmateRole") || "Tenant";

let savedUser = null;

try {
    savedUser = JSON.parse(
        localStorage.getItem("rentmateUser") ||
        sessionStorage.getItem("rentmateUser") ||
        "null"
    );
} catch (error) {
    savedUser = null;
}

const userName = savedUser && savedUser.email
    ? savedUser.email.split("@")[0]
    : "Guest User";

let properties = [];

try {
    properties = JSON.parse(
        localStorage.getItem("rentmateProperties") || "[]"
    );

    if (!Array.isArray(properties)) {
        properties = [];
    }
} catch (error) {
    properties = [];
}

// User information

document.getElementById("userName").textContent = userName;
document.getElementById("userRole").textContent = role;

document.getElementById("userAvatar").textContent =
    userName.charAt(0).toUpperCase();

document.getElementById("topAvatar").textContent =
    userName.charAt(0).toUpperCase();

document.getElementById("topRole").textContent = role;

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-PK", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Role-based interface

const isLandlord = role === "Landlord";

if (!isLandlord) {
    document.getElementById("addPropertyBtn").style.display = "none";

    document.getElementById("bannerTitle").textContent =
        "Explore your rental home.";

    document.getElementById("bannerText").textContent =
        "View available property information.";

    document.getElementById("sectionTitle").textContent =
        "Available Property Records";
}

// Save data

function saveProperties() {
    localStorage.setItem(
        "rentmateProperties",
        JSON.stringify(properties)
    );
}

// Safe text for HTML

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Update statistics

function updateStats() {

    const occupied = properties.filter(
        p => p.status === "Occupied"
    ).length;

    const vacant = properties.filter(
        p => p.status === "Vacant"
    ).length;

    const rent = properties
        .filter(p => p.status === "Occupied")
        .reduce((sum, p) => sum + Number(p.rent), 0);

    document.getElementById("totalProperties").textContent =
        properties.length;

    document.getElementById("occupiedProperties").textContent =
        occupied;

    document.getElementById("vacantProperties").textContent =
        vacant;

    document.getElementById("totalRent").textContent =
        "Rs. " + rent.toLocaleString("en-PK");
}

// Display properties

function displayProperties() {

    const list = document.getElementById("propertyList");
    const empty = document.getElementById("emptyState");

    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const filter = document.getElementById("statusFilter").value;

    const filtered = properties.filter(function(p) {

        const matchesSearch =
            p.name.toLowerCase().includes(search) ||
            p.address.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || p.status === filter;

        return matchesSearch && matchesStatus;
    });

    updateStats();

    if (filtered.length === 0) {
        list.innerHTML = "";
        empty.style.display = "block";

        empty.querySelector("h3").textContent =
            properties.length === 0
            ? "No Properties Added Yet"
            : "No Matching Properties";

        empty.querySelector("p").textContent =
            properties.length === 0
            ? "Add your first rental property to get started."
            : "Try changing your search or filter.";

        return;
    }

    empty.style.display = "none";

    list.innerHTML = filtered.map(function(p) {

        const statusClass =
            p.status === "Vacant" ? "vacant" : "";

        return `
            <div class="property-card">

                <div class="property-top">
                    <div class="property-icon">🏠</div>

                    <span class="property-status ${statusClass}">
                        ${escapeHTML(p.status)}
                    </span>
                </div>

                <h3>${escapeHTML(p.name)}</h3>

                <p class="property-address">
                    📍 ${escapeHTML(p.address)}
                </p>

                <div class="property-details">

                    <div>
                        Property Type
                        <strong>${escapeHTML(p.type)}</strong>
                    </div>

                    <div>
                        Bedrooms
                        <strong>${escapeHTML(p.bedrooms)}</strong>
                    </div>

                    <div>
                        Monthly Rent
                        <strong>Rs. ${Number(p.rent).toLocaleString("en-PK")}</strong>
                    </div>

                </div>

                ${isLandlord ? `
                    <div class="property-actions">

                        <button class="edit-btn"
                            onclick="editProperty('${p.id}')">
                            ✏ Edit
                        </button>

                        <button class="delete-btn"
                            onclick="deleteProperty('${p.id}')">
                            🗑 Delete
                        </button>

                    </div>
                ` : ""}

            </div>
        `;

    }).join("");
}

// Open add property form

function openForm() {

    if (!isLandlord) return;

    document.getElementById("propertyForm").reset();

    document.getElementById("editId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add New Property";

    document.getElementById("saveBtn").textContent =
        "Save Property";

    document.getElementById("propertyModal").classList.add("show");
}

// Close form

function closeForm() {
    document.getElementById("propertyModal").classList.remove("show");
}

// Add or update property

document.getElementById("propertyForm").addEventListener(
    "submit",
    function(e) {

        e.preventDefault();

        if (!isLandlord) return;

        const id = document.getElementById("editId").value;

        const property = {

            id: id || Date.now().toString(),

            name: document.getElementById("propertyName")
                .value.trim(),

            address: document.getElementById("propertyAddress")
                .value.trim(),

            type: document.getElementById("propertyType").value,

            rent: Number(document.getElementById("propertyRent").value),

            bedrooms: Number(
                document.getElementById("propertyBedrooms").value
            ),

            status: document.getElementById("propertyStatus").value

        };

        if (
            !property.name ||
            !property.address ||
            !property.type ||
            !Number.isFinite(property.rent) ||
            property.rent <= 0 ||
            !Number.isInteger(property.bedrooms) ||
            property.bedrooms < 0
        ) {
            showToast("Please enter valid property details.");
            return;
        }

        if (id) {

            const index = properties.findIndex(p => p.id === id);

            if (index !== -1) {
                properties[index] = property;
                showToast("Property updated successfully!");
            }

        } else {

            properties.push(property);
            showToast("Property added successfully!");

        }

        saveProperties();

        closeForm();

        displayProperties();

    }
);

// Edit property

function editProperty(id) {

    if (!isLandlord) return;

    const property = properties.find(p => p.id === id);

    if (!property) return;

    document.getElementById("editId").value = property.id;
    document.getElementById("propertyName").value = property.name;
    document.getElementById("propertyAddress").value = property.address;
    document.getElementById("propertyType").value = property.type;
    document.getElementById("propertyRent").value = property.rent;
    document.getElementById("propertyBedrooms").value = property.bedrooms;
    document.getElementById("propertyStatus").value = property.status;

    document.getElementById("modalTitle").textContent =
        "Edit Property";

    document.getElementById("saveBtn").textContent =
        "Update Property";

    document.getElementById("propertyModal").classList.add("show");
}

// Delete property

function deleteProperty(id) {

    if (!isLandlord) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    properties = properties.filter(p => p.id !== id);

    saveProperties();

    displayProperties();

    showToast("Property deleted successfully!");
}

// Search and filter

document.getElementById("searchInput").addEventListener(
    "input",
    displayProperties
);

document.getElementById("statusFilter").addEventListener(
    "change",
    displayProperties
);

// Notification

let toastTimer;

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {
        toast.classList.remove("show");
    }, 2500);
}

// Initial display

displayProperties();
