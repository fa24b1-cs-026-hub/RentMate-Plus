import { app } from "./firebase-config.js";
import {
    getAuth, createUserWithEmailAndPassword, updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
    getFirestore, doc, setDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);
const $ = id => document.getElementById(id);

function show(text, ok = false) {
    $("formMessage").style.color = ok ? "#19A995" : "#D9534F";
    $("formMessage").textContent = text;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Pakistani mobile: 03XXXXXXXXX or +923XXXXXXXXX
function isValidPhone(phone) {
    return /^(0|\+92)3\d{9}$/.test(phone);
}

function friendlyError(code) {
    const messages = {
        "auth/email-already-in-use": "This email is already registered. Please log in.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password must be at least 6 characters.",
        "auth/network-request-failed": "Network error. Please check your internet connection."
    };
    return messages[code] || "Something went wrong. Error: " + code;
}

$("signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const button = e.target.querySelector("button[type=submit]");
    const fullName = $("fullName").value.trim();
    const phone = $("phone").value.replace(/[\s-]/g, "");
    const email = $("email").value.trim();
    const password = $("password").value;
    const confirmPassword = $("confirmPassword").value;

    if (fullName.length < 3) return show("Please enter your full name (at least 3 characters).");
    if (!isValidPhone(phone)) return show("Please enter a valid phone number, e.g. 03001234567.");
    if (!isValidEmail(email)) return show("Please enter a valid email address.");
    if (password.length < 8) return show("Password must be at least 8 characters.");
    if (password !== confirmPassword) return show("Passwords do not match.");

    button.disabled = true;
    show("Creating your account...", true);

    let cred;
    try {
        cred = await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
        button.disabled = false;
        return show(friendlyError(err.code));
    }

    // The account exists now. Saving the extra details must not block the user.
    try {
        await updateProfile(cred.user, { displayName: fullName });
        await setDoc(doc(db, "users", cred.user.uid, "data", "profile"), {
            fullName, phone, email, createdAt: Date.now()
        });
    } catch (err) {
        console.warn("Profile details were not saved:", err);
    }

    // Same format login.js uses, so the dashboard shows the user's name
    localStorage.setItem("rentmateUser", JSON.stringify({ email, name: fullName }));
    window.location.replace("role-selection.html");
});