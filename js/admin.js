const addCourseButton = document.querySelector("#add-course");
const courseDialog = document.querySelector("#course-dialog");
const courseForm = document.querySelector("#course-form");
const courseError = document.querySelector("#course-error");

function isAdmin() {
    return getCurrentUser()?.role === "admin";
}

function updateAdmin() {
    addCourseButton.hidden = !isAdmin();
    if (addCourseButton.hidden) courseDialog.close();
}

function readCourse() {
    const data = new FormData(courseForm);
    const enteredSubject = data.get("subject").trim();
    const existing = courses.find(course => course.subject.toLowerCase() === enteredSubject.toLowerCase());
    return {
        title: data.get("title").trim(),
        number: data.get("number").trim().toUpperCase(),
        days: Number(data.get("days")),
        price: Number(data.get("price")),
        startDate: data.get("startDate"),
        subject: existing?.subject ?? enteredSubject,
        image: data.get("image"),
        description: data.get("description").trim(),
        formats: data.getAll("formats[]"),
        popular: false
    };
}

function validateCourse(course, added) {
    if (!course.title || !course.subject || !course.description) {
        return "Fyll i titel, ämne och beskrivning.";
    }
    if (!/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(course.number)) {
        return "Använd bokstäver A–Z, siffror och bindestreck i kursnumret.";
    }
    if ([...initialCourses, ...added].some(item => item.number === course.number)) {
        return "Kursnumret används redan.";
    }
    if (!Number.isSafeInteger(course.days) || !Number.isSafeInteger(course.price)) {
        return "Ange antal dagar och pris i hela tal.";
    }
    if (course.startDate.length !== 10 || course.startDate < new Date().toLocaleDateString("sv-SE")) {
        return "Ange dagens datum eller ett senare datum med fyrsiffrigt år.";
    }
    if (!initialCourses.some(item => item.image === course.image)) {
        return "Välj en av kursbilderna.";
    }
    if (!course.formats.length || !course.formats.every(name => ["Klassrum", "Distans"].includes(name))) {
        return "Välj minst en kursform.";
    }
}

addCourseButton.addEventListener("click", () => {
    if (!isAdmin()) return;
    courseForm.reset();
    courseError.textContent = "";
    courseForm.elements.startDate.min = new Date().toLocaleDateString("sv-SE");
    courseDialog.showModal();
});

document.querySelector("#cancel-course").addEventListener("click", () => courseDialog.close());

courseForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!isAdmin() || !courseDialog.open) {
        updateAdmin();
        return;
    }

    const course = readCourse();
    const added = getAddedCourses();
    const error = validateCourse(course, added);
    if (error) {
        courseError.textContent = error;
        return;
    }

    added.push(course);
    try {
        localStorage.setItem("westcoast.courses", JSON.stringify(added));
    } catch {
        courseError.textContent = "Kursen kunde inte sparas. Kontrollera webbläsarens lagring.";
        return;
    }

    refreshCatalog(added);
    courseDialog.close();
    location.hash = courseHash(course);
});

document.addEventListener("accountchange", updateAdmin);
updateAdmin();
