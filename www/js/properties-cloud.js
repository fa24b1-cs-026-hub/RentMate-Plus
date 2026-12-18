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
    const ref = doc(db, "users", user.uid, "data", "properties");
    const upload = () => setDoc(ref, { items: properties })
        .catch(e => alert("Save nahi hua: " + e.code));

    try {
        const saved = await getDoc(ref);
        if (saved.exists()) {
            properties = saved.data().items;
            localStorage.setItem("rentmateProperties", JSON.stringify(properties));
            displayProperties();
        } else {
            await upload();
        }
    } catch (e) {
        alert("Database error: " + e.code);
        return;
    }

    const saveLocal = window.saveProperties;
    window.saveProperties = () => { saveLocal(); upload(); };
});