import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged }
    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc }
    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const db = getFirestore(app);

onAuthStateChanged(getAuth(app), async user => {
    if (!user) {
        window.location.href = "pages/login.html";
        return;
    }
    if (!localStorage.getItem("rentmateUser") && !sessionStorage.getItem("rentmateUser")) {
        localStorage.setItem("rentmateUser", JSON.stringify({ email: user.email }));
    }
    const nm = user.displayName ? user.displayName.split(" ")[0] : user.email.split("@")[0];
    const shown = nm.charAt(0).toUpperCase() + nm.slice(1);
    ["userName"].forEach(id => document.getElementById(id).textContent = shown);
    ["userAvatar", "topAvatar"].forEach(id => document.getElementById(id).textContent = shown.charAt(0));
    const ref = doc(db, "users", user.uid, "data", "properties");
    const upload = () => setDoc(ref, { items: properties })
        .catch(e => alert("Could not save: " + e.code));

    try {
        const saved = await getDoc(ref);
        if (saved.exists()) {
            properties = saved.data().items;
            localStorage.setItem("rentmateProperties", JSON.stringify(properties));
            displayProperties();
        } else {
            properties = [];
            localStorage.setItem("rentmateProperties", "[]");
            displayProperties();
            await upload();
        }
    } catch (e) {
        alert("Database error: " + e.code);
        return;
    }

    const saveLocal = window.saveProperties;
    window.saveProperties = () => { saveLocal(); upload(); };
});