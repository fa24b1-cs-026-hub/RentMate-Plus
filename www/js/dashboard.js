
const role = localStorage.getItem("rentmateRole") || "Landlord";

const savedUser = JSON.parse(
    localStorage.getItem("rentmateUser") ||
    sessionStorage.getItem("rentmateUser") ||
    "null"
);

if (!localStorage.getItem("rentmateRole")) {
    window.location.href = "pages/role-selection.html";
}

const userName = savedUser && savedUser.email
    ? savedUser.email.split("@")[0]
    : "Guest User";

const isLandlord = role === "Landlord";

document.getElementById("userName").textContent = userName;
document.getElementById("userRole").textContent = role;
document.getElementById("userAvatar").textContent = userName.charAt(0).toUpperCase();
document.getElementById("topAvatar").textContent = userName.charAt(0).toUpperCase();

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-PK", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

document.getElementById("welcomeHeading").textContent =
    "Welcome back, " + userName + "!";

document.getElementById("welcomeText").textContent =
    isLandlord
    ? "Here is what's happening with your properties."
    : "Here is your personal rental overview.";

document.getElementById("bannerHeading").textContent =
    isLandlord
    ? "Your properties. Your control."
    : "Your home. Everything organized.";

document.getElementById("bannerText").textContent =
    isLandlord
    ? "Manage properties, tenants and rental activities with ease."
    : "Keep track of payments, agreements and maintenance in one place.";

document.getElementById("bannerIcon").textContent =
    isLandlord ? "🏡" : "🔑";


// Dashboard Statistics

const landlordStats = [
    {icon:"🏠", title:"Total Properties", value:"04", note:"Demo portfolio", color:"#E8F7F3"},
    {icon:"👥", title:"Active Tenants", value:"12", note:"Demo records", color:"#EEF1FA"},
    {icon:"💰", title:"Monthly Rent", value:"Rs. 85K", note:"Expected amount", color:"#FFF4E5"},
    {icon:"🔧", title:"Maintenance", value:"03", note:"Requests pending", color:"#FCEDEE"}
];

const tenantStats = [
    {icon:"🏡", title:"My Property", value:"01", note:"Active rental", color:"#E8F7F3"},
    {icon:"💳", title:"Monthly Rent", value:"Rs. 25K", note:"Monthly amount", color:"#EEF1FA"},
    {icon:"📅", title:"Next Due Date", value:"05 Jan", note:"Upcoming payment", color:"#FFF4E5"},
    {icon:"🔧", title:"My Requests", value:"02", note:"Maintenance requests", color:"#FCEDEE"}
];

const stats = isLandlord ? landlordStats : tenantStats;

document.getElementById("statsGrid").innerHTML =
    stats.map(item => `
        <div class="stat-card">
            <div class="stat-top">
                <div class="stat-icon" style="background:${item.color}">
                    ${item.icon}
                </div>
                <span class="stat-note">${item.note}</span>
            </div>
            <h3>${item.value}</h3>
            <p>${item.title}</p>
        </div>
    `).join("");


// Recent Activity

const landlordActivities = [
    {icon:"💰", title:"Rent payment recorded", detail:"Apartment 02 • Demo activity", status:"Recorded"},
    {icon:"🔧", title:"Maintenance request received", detail:"Water leakage • Demo activity", status:"New"},
    {icon:"📄", title:"Rental agreement updated", detail:"Property 01 • Demo activity", status:"Updated"},
    {icon:"🏠", title:"Property record added", detail:"Apartment 04 • Demo activity", status:"Added"}
];

const tenantActivities = [
    {icon:"💳", title:"Monthly rent reminder", detail:"Upcoming rental payment", status:"Reminder"},
    {icon:"📄", title:"Rental agreement available", detail:"View your rental document", status:"Available"},
    {icon:"🔧", title:"Maintenance request", detail:"Kitchen tap repair • Demo activity", status:"Pending"},
    {icon:"✉", title:"New landlord message", detail:"Check your messages", status:"New"}
];

const activities = isLandlord
    ? landlordActivities
    : tenantActivities;

document.getElementById("activityList").innerHTML =
    activities.map(item => `
        <div class="activity-item">
            <div class="activity-icon">${item.icon}</div>
            <div class="activity-info">
                <strong>${item.title}</strong>
                <small>${item.detail}</small>
            </div>
            <span class="status">${item.status}</span>
        </div>
    `).join("");


// Quick Actions

const landlordActions = [
    {icon:"🏠", title:"Add Property", page:"properties.html"},
    {icon:"👥", title:"Manage Tenants", page:"properties.html"},
    {icon:"💰", title:"Rent Records", page:"rent-bills.html"},
    {icon:"🔧", title:"Maintenance", page:"maintenance.html"},
    {icon:"📋", title:"Inspection", page:"inspection.html"},
    {icon:"✉", title:"Messages", page:"messages.html"}
];

const tenantActions = [
    {icon:"💳", title:"View Rent", page:"rent-bills.html"},
    {icon:"📄", title:"My Agreement", page:"agreements.html"},
    {icon:"🔧", title:"Request Repair", page:"maintenance.html"},
    {icon:"📋", title:"Property Details", page:"properties.html"},
    {icon:"✉", title:"Contact Landlord", page:"messages.html"},
    {icon:"🔍", title:"Inspection Records", page:"inspection.html"}
];

const actions = isLandlord ? landlordActions : tenantActions;

document.getElementById("quickActions").innerHTML =
    actions.map(item => `
        <button class="quick-btn"
            onclick="window.location.href='${item.page}'">
            <span>${item.icon}</span>
            <strong>${item.title} →</strong>
        </button>
    `).join("");


// Bottom Overview

document.getElementById("bottomTitle").textContent =
    isLandlord ? "Property Portfolio" : "My Rental Information";

document.getElementById("bottomDescription").textContent =
    isLandlord
    ? "A quick look at your managed properties."
    : "Your current rental details at a glance.";

document.getElementById("viewAll").href =
    isLandlord ? "../properties.html" : "agreements.html";
const overview = isLandlord
    ? [
        ["Apartment 01", "Islamabad • Occupied", "Active"],
        ["Apartment 02", "Rawalpindi • Occupied", "Active"],
        ["House 03", "Islamabad • Available", "Vacant"]
    ]
    : [
        ["Current Residence", "Apartment 02 • Rawalpindi", "Active"],
        ["Monthly Rent", "Rs. 25,000 • Demo amount", "Monthly"],
        ["Rental Agreement", "Your digital rental record", "Available"]
    ];

document.getElementById("overviewContent").innerHTML =
    overview.map(item => `
        <div class="overview-box">
            <div>
                <strong>${item[0]}</strong>
                <small>${item[1]}</small>
            </div>
            <span class="status">${item[2]}</span>
        </div>
    `).join("");


// Notification Message

function showNotice(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(function() {
        toast.classList.remove("show");
    }, 2500);
}
// Logout Function
function logoutUser() {
    localStorage.removeItem("rentmateRole");
    localStorage.removeItem("rentmateUser");
    sessionStorage.removeItem("rentmateUser");

    window.location.href = "pages/login.html";
}
