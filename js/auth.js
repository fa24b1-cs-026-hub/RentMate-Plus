import { app } from "./firebase-config.js";
import {
    getAuth, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const auth = getAuth(app);
const inPagesFolder = window.location.pathname.includes("/pages/");
const loginPage = inPagesFolder ? "login.html" : "pages/login.html";

async function checkLogin() {
    // Firebase ko session restore hone ka time do
    if (auth.authStateReady) await auth.authStateReady();

    const user = auth.currentUser;
    console.log("auth check:", location.pathname, user ? user.email : "NO USER");

    if (!user) {
        window.location.replace(loginPage);
        return;
    }

    const name = (user.email || "").split("@")[0];
    const cap = name.charAt(0).toUpperCase() + name.slice(1);
    document.querySelectorAll("[data-user-email]").forEach(el => {
        el.textContent = user.email;
    });
    const nameEl = document.getElementById("userName");
    if (nameEl) nameEl.textContent = cap;
    ["userAvatar", "topAvatar"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = cap.charAt(0);
    });
}

checkLogin();

// Keep the page in sync if the user logs out in another tab
onAuthStateChanged(auth, (user) => {
    if (!user) window.location.replace(loginPage);
});

document.querySelectorAll("[data-logout]").forEach(btn => {
    btn.addEventListener("click", async (e) => {
        e.preventDefault();
        await signOut(auth);
        localStorage.removeItem("rentmateRole");
        window.location.replace(loginPage);
    });
});

window.addEventListener("pageshow", (e) => {
    if (e.persisted) window.location.reload();
});