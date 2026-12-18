document.addEventListener("DOMContentLoaded", function () {

    function goToDashboard(role) {
        localStorage.setItem("rentmateRole", role);
        window.location.assign("dashboard.html");
    }

    document.getElementById("landlordBtn").addEventListener("click", function () {
        goToDashboard("Landlord");
    });

    document.getElementById("tenantBtn").addEventListener("click", function () {
        goToDashboard("Tenant");
    });
});