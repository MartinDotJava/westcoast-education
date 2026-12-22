const demoAdmin = {
    email: "admin@example.com",
    name: "Demo",
    salt: "5DYJttlXT10qFG2mPBw/rQ==",
    hash: "aofFAxKIo6av8KJQcm0d9dFku24xDc2o1k8ZKKvz6dc="
};

const accountButton = document.querySelector("#account-button");
const accountDialog = document.querySelector("#account-dialog");
const accountForm = document.querySelector("#account-form");
const accountError = document.querySelector("#account-error");
const switchAccount = document.querySelector("#switch-account");
const submitAccount = accountForm.querySelector("button[type=submit]");
const fields = accountForm.elements;

function getStudents() {
    return JSON.parse(localStorage.getItem("westcoast.students") || "[]");
}

function findAccount(email, students = getStudents()) {
    if (email === demoAdmin.email) return demoAdmin;
    return students.find(student => student.email === email);
}

function getCurrentUser() {
    const email = sessionStorage.getItem("westcoast.email");
    const account = email && findAccount(email);
    if (!account) return null;

    const role = account === demoAdmin ? "admin" : "student";
    return { name: account.name, email, role };
}

async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey(
        "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits({
        name: "PBKDF2",
        hash: "SHA-256",
        salt: Uint8Array.from(atob(salt), char => char.charCodeAt(0)),
        iterations: 600000
    }, key, 256);
    return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

async function registerStudent(name, email, password, repeat) {
    if (!/\p{L}/u.test(name)) return "Skriv ditt namn.";
    if (password.trim().length < 8) return "Lösenordet behöver minst 8 tecken.";
    if (password !== repeat) return "Lösenorden stämmer inte överens.";

    const salt = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
    const hash = await hashPassword(password, salt);
    if (!accountDialog.open) return;

    const students = getStudents();
    if (findAccount(email, students)) {
        return "E-postadressen används redan.";
    }

    students.push({ name, email, salt, hash });
    localStorage.setItem("westcoast.students", JSON.stringify(students));
}

async function checkLogin(email, password) {
    const account = findAccount(email);
    if (!account || await hashPassword(password, account.salt) !== account.hash) {
        return "Fel e-postadress eller lösenord.";
    }
}

function updateAccount() {
    const user = getCurrentUser();
    const label = user?.role === "admin" ? "Administratör" : "Elev";
    document.querySelector("#account-status").textContent = user ? `${user.name} · ${label}` : "";
    accountButton.textContent = user ? "Logga ut" : "Logga in";
    document.dispatchEvent(new Event("accountchange"));
}

function setRegistration(registering) {
    accountError.textContent = "";
    document.querySelector("#password-hint").hidden = !registering;
    fields.password.value = "";
    fields.password.autocomplete = registering ? "new-password" : "current-password";
    fields.repeat.value = "";
    for (const input of [fields.fullName, fields.repeat]) {
        input.disabled = !registering;
        input.parentElement.hidden = !registering;
    }
    submitAccount.textContent = registering ? "Skapa elevkonto" : "Logga in";
    document.querySelector("#account-title").textContent = submitAccount.textContent;
    switchAccount.textContent = registering ? "Logga in" : "Skapa elevkonto";
    if (accountDialog.open) (registering ? fields.fullName : fields.email).focus();
}

accountButton.addEventListener("click", () => {
    if (submitAccount.disabled) return;
    if (getCurrentUser()) {
        sessionStorage.removeItem("westcoast.email");
        updateAccount();
        return;
    }
    setRegistration(false);
    accountDialog.showModal();
});

switchAccount.addEventListener("click", () => setRegistration(fields.fullName.disabled));
document.querySelector("#cancel-account").addEventListener("click", () => accountDialog.close());
accountDialog.addEventListener("close", () => accountForm.reset());

accountForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitAccount.disabled) return;
    const email = fields.email.value.trim().toLowerCase();
    const password = fields.password.value;
    accountError.textContent = "";
    submitAccount.disabled = switchAccount.disabled = true;

    try {
        const error = fields.fullName.disabled
            ? await checkLogin(email, password)
            : await registerStudent(fields.fullName.value.trim(), email, password, fields.repeat.value);
        if (!accountDialog.open) return;
        if (error) {
            accountError.textContent = error;
            return;
        }
        sessionStorage.setItem("westcoast.email", email);
        updateAccount();
        accountDialog.close();
    } catch {
        accountError.textContent = "Kontrollera att lagring är tillåten och använd localhost eller HTTPS.";
    } finally {
        submitAccount.disabled = switchAccount.disabled = false;
    }
});

updateAccount();
