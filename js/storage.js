function startPage(cfg) {
    const role = localStorage.getItem("rentmateRole") || "Tenant";
    const canAdd = true, canUpdate = true;
    const key = "rentmate_" + cfg.key;
    const $ = id => document.getElementById(id);
    let items = [];
    const safe = v => String(v).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

    $("userRole").textContent = role;
    $("addBtn").style.display = canAdd ? "" : "none";
    $("fields").innerHTML = cfg.fields.map(([name, label, type]) =>
        `<label>${label}</label><input id="${name}" type="${type}" ${type === "number" ? 'min="1"' : ""} required>`).join("");

    let upload = () => {};

    function save() {
        localStorage.setItem(key, JSON.stringify(items));
        upload();
        show();
    }
    function show() {
        $("list").innerHTML = items.length ? items.map((item, i) => `
            <div class="property-card">
                <div class="property-top">
                    <div class="property-icon">${cfg.icon}</div>
                    <span class="property-status ${item.status === cfg.status[0] ? "vacant" : ""}">${safe(item.status)}</span>
                </div>
                ${cfg.fields.map(([name, label]) => `<p class="property-address">${label}: <b>${safe(item[name])}</b></p>`).join("")}
                <div class="property-actions">
                    ${canUpdate ? `<button class="edit-btn" data-toggle="${i}">Change status</button>` : ""}
                    ${canAdd ? `<button class="delete-btn" data-delete="${i}">Delete</button>` : ""}
                </div>
            </div>`).join("") : "<p>No records yet. Click + Add New to start.</p>";
    }
    $("list").onclick = e => {
        const { toggle, delete: del } = e.target.dataset;
        if (toggle !== undefined) {
            const item = items[toggle];
            item.status = item.status === cfg.status[0] ? cfg.status[1] : cfg.status[0];
            save();
        } else if (del !== undefined && confirm("Delete this record?")) {
            items.splice(del, 1);
            save();
        }
    };
    $("addBtn").onclick = () => $("modal").classList.add("show");
    $("closeBtn").onclick = () => $("modal").classList.remove("show");
    $("form").onsubmit = e => {
        e.preventDefault();
        const item = { status: cfg.status[0] };
        cfg.fields.forEach(([name]) => item[name] = $(name).value.trim());
        items.push(item);
        e.target.reset();
        $("modal").classList.remove("show");
        save();
    };
    show();
    connect();

    async function connect() {
        const addBtn = $("addBtn"), list = $("list");
        addBtn.disabled = true;
        list.style.pointerEvents = "none";
        try {
            const base = "https://www.gstatic.com/firebasejs/10.12.2/";
            const { app } = await import("./firebase-config.js");
            const { getAuth, onAuthStateChanged } = await import(base + "firebase-auth.js");
            const { getFirestore, doc, getDoc, setDoc } = await import(base + "firebase-firestore.js");
            const user = await new Promise(done => {
                const stop = onAuthStateChanged(getAuth(app), u => { stop(); done(u); });
            });
            if (!user) {
                location.href = "login.html";
                return;
            }
            const ref = doc(getFirestore(app), "users", user.uid, "data", cfg.key);
            const send = () => setDoc(ref, { items }).catch(e => alert("Could not save: " + e.code));
            const saved = await getDoc(ref);
            items = saved.exists() ? saved.data().items : [];
            localStorage.setItem(key, JSON.stringify(items));
            show();
            upload = send;
            addBtn.disabled = false;
            list.style.pointerEvents = "";
        } catch (e) {
            alert("Database error: " + (e.code || e.message));
        }
    }
}