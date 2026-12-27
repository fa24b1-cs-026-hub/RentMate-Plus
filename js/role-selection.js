const $ = id => document.getElementById(id);

function choose(role) {
    localStorage.setItem("rentmateRole", role);
    window.location.replace("dashboard.html");
}

$("landlordBtn").addEventListener("click", () => choose("Landlord"));
$("tenantBtn").addEventListener("click", () => choose("Tenant"));