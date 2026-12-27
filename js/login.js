import { app } from "./firebase-config.js";
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail }
    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const auth = getAuth(app);
const $ = id => document.getElementById(id);

function show(text, ok) {
    $("formMessage").style.color = ok ? "#19A995" : "#D9534F";
    $("formMessage").textContent = text;
}

async function enter(action) {
    const email = $("email").value.trim();
    const password = $("password").value;
    if (!email || password.length < 6) {
        return show("Email aur kam az kam 6 characters ka password likhein.");
    }
    try {
        const cred = await action(auth, email, password);
        const store = $("remember").checked ? localStorage : sessionStorage;
        localStorage.removeItem("rentmateUser");
        store.setItem("rentmateUser", JSON.stringify({ email, name: cred.user.displayName || "" }));
        window.location.href = "role-selection.html";
    } catch (error) {
        show("Error: " + error.code);
    }
}

$("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    enter(signInWithEmailAndPassword);
});

$("togglePassword")?.addEventListener("click", () => {
    const hidden = $("password").type === "password";
    $("password").type = hidden ? "text" : "password";
    $("togglePassword").textContent = hidden ? "Hide" : "Show";
});

$("forgotPassword")?.addEventListener("click", async e => {
    e.preventDefault();
    try {
        await sendPasswordResetEmail(auth, $("email").value.trim());
        show("Agar account mojood hai to reset email bhej di gayi hai.", true);
    } catch (error) {
        show("Sahi email likhein.");
    }
});