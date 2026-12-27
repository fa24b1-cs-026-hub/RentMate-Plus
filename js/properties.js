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


const rawName = savedUser && savedUser.name ? savedUser.name.split(" ")[0]
    : savedUser && savedUser.email ? savedUser.email.split("@")[0] : "User";
const userName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

// Data is loaded from the cloud (properties-cloud.js); starts empty
let properties = [];

document.getElementById("userName").textContent = userName;
document.getElementById("userRole").textContent = role;
document.getElementById("userAvatar").textContent = userName.charAt(0);
document.getElementById("topAvatar").textContent = userName.charAt(0);
document.getElementById("topRole").textContent = role;
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-PK", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

// Both Landlord and Tenant can add their own properties
const isLandlord = true;

if (role !== "Landlord") {
    document.getElementById("bannerTitle").textContent = "Your rental home.";
    document.getElementById("bannerText").textContent = "Add and manage your rental details.";
    document.getElementById("sectionTitle").textContent = "My Properties";
}

function saveProperties() {
    localStorage.setItem("rentmateProperties", JSON.stringify(properties));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
}

function updateStats() {
    const occupied = properties.filter(p => p.status === "Occupied");
    const vacant = properties.filter(p => p.status === "Vacant");
    const rent = occupied.reduce((sum, p) => sum + Number(p.rent), 0);

    document.getElementById("totalProperties").textContent = properties.length;
    document.getElementById("occupiedProperties").textContent = occupied.length;
    document.getElementById("vacantProperties").textContent = vacant.length;
    document.getElementById("totalRent").textContent = "Rs. " + rent.toLocaleString("en-PK");
}

function displayProperties() {
    const list = document.getElementById("propertyList");
    const empty = document.getElementById("emptyState");
    const search = document.getElementById("searchInput").value.toLowerCase().trim();
    const filter = document.getElementById("statusFilter").value;

    const filtered = properties.filter(function (p) {
        const matchesSearch =
            p.name.toLowerCase().includes(search) ||
            p.address.toLowerCase().includes(search);
        const matchesStatus = filter === "All" || p.status === filter;
        return matchesSearch && matchesStatus;
    });

    updateStats();

    if (filtered.length === 0) {
        list.innerHTML = "";
        empty.style.display = "block";
        empty.querySelector("h3").textContent =
            properties.length === 0 ? "No Properties Added Yet" : "No Matching Properties";
        empty.querySelector("p").textContent =
            properties.length === 0
                ? "Click + Add Property to add your first property."
                : "Try changing your search or filter.";
        return;
    }

    empty.style.display = "none";

    list.innerHTML = filtered.map(function (p) {
        const statusClass = p.status === "Vacant" ? "vacant" : "";
        return `
            <div class="property-card">
                <div class="property-top">
                    <div class="property-icon">🏠</div>
                    <span class="property-status ${statusClass}">${escapeHTML(p.status)}</span>
                </div>
                <h3>${escapeHTML(p.name)}</h3>
                <p class="property-address">📍 ${escapeHTML(p.address)}</p>
                <div class="property-details">
                    <div>Property Type<strong>${escapeHTML(p.type)}</strong></div>
                    <div>Bedrooms<strong>${escapeHTML(p.bedrooms)}</strong></div>
                    <div>Monthly Rent<strong>Rs. ${Number(p.rent).toLocaleString("en-PK")}</strong></div>
                </div>
                <div class="property-actions">
                    <button class="edit-btn" onclick="editProperty('${p.id}')">✏ Edit</button>
                    <button class="delete-btn" onclick="deleteProperty('${p.id}')">🗑 Delete</button>
                </div>
            </div>`;
    }).join("");
}

function openForm() {
    document.getElementById("propertyForm").reset();
    document.getElementById("editId").value = "";
    document.getElementById("modalTitle").textContent = "Add New Property";
    document.getElementById("saveBtn").textContent = "Save Property";
    document.getElementById("propertyModal").classList.add("show");
}

function closeForm() {
    document.getElementById("propertyModal").classList.remove("show");
}

document.getElementById("propertyForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const id = document.getElementById("editId").value;
    const property = {
        id: id || Date.now().toString(),
        name: document.getElementById("propertyName").value.trim(),
        address: document.getElementById("propertyAddress").value.trim(),
        type: document.getElementById("propertyType").value,
        rent: Number(document.getElementById("propertyRent").value),
        bedrooms: Number(document.getElementById("propertyBedrooms").value),
        status: document.getElementById("propertyStatus").value
    };

    if (
        !property.name || !property.address || !property.type ||
        !Number.isFinite(property.rent) || property.rent <= 0 ||
        !Number.isInteger(property.bedrooms) || property.bedrooms < 0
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
});

function editProperty(id) {
    const property = properties.find(p => p.id === id);
    if (!property) return;

    document.getElementById("editId").value = property.id;
    document.getElementById("propertyName").value = property.name;
    document.getElementById("propertyAddress").value = property.address;
    document.getElementById("propertyType").value = property.type;
    document.getElementById("propertyRent").value = property.rent;
    document.getElementById("propertyBedrooms").value = property.bedrooms;
    document.getElementById("propertyStatus").value = property.status;
    document.getElementById("modalTitle").textContent = "Edit Property";
    document.getElementById("saveBtn").textContent = "Update Property";
    document.getElementById("propertyModal").classList.add("show");
}

function deleteProperty(id) {
    if (!confirm("Are you sure you want to delete this property?")) return;
    properties = properties.filter(p => p.id !== id);
    saveProperties();
    displayProperties();
    showToast("Property deleted successfully!");
}

document.getElementById("searchInput").addEventListener("input", displayProperties);
document.getElementById("statusFilter").addEventListener("change", displayProperties);

let toastTimer;
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}

displayProperties();

// Dashboard ke "Add Property" button se seedha form kholna
if (new URLSearchParams(location.search).get("add") === "1") openForm();