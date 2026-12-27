// RentMate+ Dashboard: shows only the signed-in user's own data
const role = localStorage.getItem("rentmateRole");

let savedUser = null;
try {
    savedUser = JSON.parse(
        localStorage.getItem("rentmateUser") ||
        sessionStorage.getItem("rentmateUser") ||
        "null"
    );
} catch (e) {}


const isLandlord = role === "Landlord";
let userName = "User";
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const money = n => "Rs. " + Number(n).toLocaleString("en-PK");

function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch (e) { return []; }
}

function showNotice(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
}

async function logoutUser() {
    try {
        const { app } = await import("./firebase-config.js");
        const auth = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
        await auth.signOut(auth.getAuth(app));
    } catch (e) {}
    localStorage.removeItem("rentmateRole");
    localStorage.removeItem("rentmateUser");
    sessionStorage.removeItem("rentmateUser");
    window.location.href = "login.html";
}

function header() {
    $("userName").textContent = userName;
    $("userRole").textContent = role;
    $("userAvatar").textContent = userName.charAt(0);
    $("topAvatar").textContent = userName.charAt(0);
    $("currentDate").textContent = new Date().toLocaleDateString("en-PK", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    $("welcomeHeading").textContent = "Welcome back, " + userName + "!";
    $("welcomeText").textContent = isLandlord
        ? "Add and manage your properties and rental records."
        : "Add and track your rental details in one place.";
    $("bannerHeading").textContent = isLandlord
        ? "Your properties. Your control."
        : "Your home. Everything organized.";
    $("bannerText").textContent = isLandlord
        ? "Start by adding your first property."
        : "Start by adding your rental details.";
    $("bannerIcon").textContent = isLandlord ? "🏡" : "🔑";
    document.querySelectorAll(".live-label").forEach(el => el.textContent = "● YOUR DATA");
}

function render() {
    const props = read("rentmateProperties");
    const bills = read("rentmate_payments");
    const requests = read("rentmate_maintenance");
    const pending = requests.filter(r => r.status === "Pending").length;
    const unpaid = bills.filter(b => b.status === "Unpaid").length;
    const occupied = props.filter(p => p.status === "Occupied");
    const rentSum = list => list.reduce((s, p) => s + Number(p.rent || 0), 0);

    const stats = isLandlord ? [
        ["🏠", "Total Properties", props.length, "#E8F7F3"],
        ["🔑", "Occupied", occupied.length, "#EEF1FA"],
        ["💰", "Monthly Rent", money(rentSum(occupied)), "#FFF4E5"],
        ["🔧", "Pending Maintenance", pending, "#FCEDEE"]
    ] : [
        ["🏡", "My Properties", props.length, "#E8F7F3"],
        ["💳", "Monthly Rent", money(rentSum(props)), "#EEF1FA"],
        ["📅", "Unpaid Bills", unpaid, "#FFF4E5"],
        ["🔧", "My Requests", pending, "#FCEDEE"]
    ];
    $("statsGrid").innerHTML = stats.map(s => `
        <div class="stat-card">
            <div class="stat-top">
                <div class="stat-icon" style="background:${s[3]}">${s[0]}</div>
                <span class="stat-note">Your records</span>
            </div>
            <h3>${esc(s[2])}</h3>
            <p>${s[1]}</p>
        </div>`).join("");

    const feed = [];
    props.slice(-1).forEach(p => feed.push(["🏠", "Property: " + p.name, p.address, p.status]));
    [["rentmate_payments", "💰", "Bill", "title"],
     ["rentmate_agreements", "📄", "Agreement", "property"],
     ["rentmate_maintenance", "🔧", "Maintenance", "problem"],
     ["rentmate_inspections", "📋", "Inspection", "property"],
     ["rentmate_messages", "✉", "Message", "subject"]].forEach(t => {
        read(t[0]).slice(-1).forEach(r => feed.push([t[1], t[2] + ": " + r[t[3]], r.date || "", r.status]));
    });
    $("activityList").innerHTML = feed.length ? feed.map(f => `
        <div class="activity-item">
            <div class="activity-icon">${f[0]}</div>
            <div class="activity-info"><strong>${esc(f[1])}</strong><small>${esc(f[2])}</small></div>
            <span class="status">${esc(f[3])}</span>
        </div>`).join("")
        : '<p style="font-size:13px;color:#8490A0">No records yet. Use the quick actions to get started.</p>';

    const actions = [
        ["🏠", isLandlord ? "Add Property" : "Add My Rental", "../properties.html?add=1"],
        ["💰", "Payments & Rent", "rent-bills.html"],
        ["📄", "Agreements", "agreements.html"],
        ["🔧", "Maintenance", "maintenance.html"],
        ["📋", "Inspection", "inspection.html"],
        ["✉", "Messages", "messages.html"]
    ];
    $("quickActions").innerHTML = actions.map(a => `
        <button class="quick-btn" onclick="window.location.href='${a[2]}'">
            <span>${a[0]}</span><strong>${a[1]} →</strong>
        </button>`).join("");

    $("bottomTitle").textContent = isLandlord ? "Property Portfolio" : "My Rental Information";
    $("bottomDescription").textContent = "Properties you have added.";
    $("viewAll").href = "../properties.html";
    $("overviewContent").innerHTML = props.length
        ? props.slice(0, 3).map(p => `
            <div class="overview-box">
                <div><strong>${esc(p.name)}</strong>
                <small>${esc(p.address)} • ${money(p.rent)}</small></div>
                <span class="status">${esc(p.status)}</span>
            </div>`).join("")
        : `<div class="overview-box">
            <div><strong>No properties yet</strong>
            <small>Add your first property</small></div>
            <a class="status" href="../properties.html?add=1">+ Add Property</a>
           </div>`;
}

async function loadFromCloud() {
    try {
        const base = "https://www.gstatic.com/firebasejs/10.12.2/";
        const { app } = await import("./firebase-config.js");
        const { getAuth, onAuthStateChanged } = await import(base + "firebase-auth.js");
        const { getFirestore, doc, getDoc } = await import(base + "firebase-firestore.js");
        const user = await new Promise(done => {
            const stop = onAuthStateChanged(getAuth(app), u => { stop(); done(u); });
        });
        if (!user) return;
        const db = getFirestore(app);
        const keys = { properties: "rentmateProperties", payments: "rentmate_payments",
            agreements: "rentmate_agreements", maintenance: "rentmate_maintenance",
            inspections: "rentmate_inspections", messages: "rentmate_messages" };
        for (const name in keys) {
            const snap = await getDoc(doc(db, "users", user.uid, "data", name));
            if (snap.exists()) localStorage.setItem(keys[name], JSON.stringify(snap.data().items));
        }
        render();
    } catch (e) {}
}

async function boot() {
    if (!savedUser || !savedUser.email) {
        // Storage khali ho to Firebase se pooch lein (loop se bachne ke liye)
        let user = null, why = "";
        try {
            const { app } = await import("./firebase-config.js");
            const auth = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
            user = await new Promise(done => {
                const stop = auth.onAuthStateChanged(auth.getAuth(app), u => { stop(); done(u); });
            });
        } catch (e) { why = e.message || String(e); }
        if (!user) {
            document.body.innerHTML = '<div style="font-family:sans-serif;padding:30px;max-width:600px">' +
                '<h2>You are not signed in</h2>' +
                '<p>Page: ' + location.href + '</p>' +
                '<p>Details: ' + (why || "no active session found") + '</p>' +
                '<p><a href="login.html">Go to login</a></p></div>';
            return;
        }
        savedUser = { email: user.email, name: user.displayName || "" };
        localStorage.setItem("rentmateUser", JSON.stringify(savedUser));
    }
    if (!role) {
        document.body.innerHTML = '<div style="font-family:sans-serif;padding:30px">' +
            '<h2>Please choose a role</h2>' +
            '<p><a href="role-selection.html">Choose your role</a></p></div>';
        return;
    }
    const rawName = savedUser.name ? savedUser.name.split(" ")[0] : savedUser.email.split("@")[0];
    userName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
    header();
    render();
    loadFromCloud();
}

boot();