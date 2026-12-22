const courseList = document.querySelector("#course-list");
const cardTemplate = document.querySelector("#course-card");
const filters = document.querySelector("#filters");
const search = document.querySelector("#search");
const subject = document.querySelector("#subject");
const format = document.querySelector("#format");
const popular = document.querySelector("#popular");
const result = document.querySelector("#result");

const courseDetails = document.querySelector("#course-details");
const catalogTitle = document.title;

function formatDate(date) {
    return new Date(date + "T00:00").toLocaleDateString("sv-SE", { dateStyle: "long" });
}

function fillCourseInfo(container, course) {
    container.querySelector(".image").className = "image " + course.image;
    container.querySelector(".number").textContent = course.number + " · " + course.subject;
    container.querySelector(".title").textContent = course.title;
    container.querySelector(".duration").textContent = course.days === 1 ? "1 dag" : `${course.days} dagar`;
    container.querySelector(".date").textContent = formatDate(course.startDate);
    container.querySelector(".price").textContent = course.price.toLocaleString("sv-SE") + " kr";
}

function courseHash(course) {
    return "#kurs/" + encodeURIComponent(course.number);
}

function createCard(course) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    fillCourseInfo(card, course);
    card.querySelector(".formats").textContent = course.formats.join(" / ");

    const link = card.querySelector(".course-link");
    link.href = courseHash(course);
    link.setAttribute("aria-label", "Visa kurs " + course.title);
    return card;
}

function showCourseDetails(course) {
    fillCourseInfo(courseDetails, course);
    courseDetails.querySelector(".description").textContent = course.description;

    const options = courseDetails.querySelector(".formats");
    const selected = course.formats.includes(format.value) ? format.value : course.formats[0];
    options.replaceChildren();
    for (const name of course.formats) {
        const label = document.createElement("label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "course-format";
        radio.value = name;
        radio.checked = name === selected;
        label.append(radio, name);
        options.append(label);
    }
}

function getSelectedCourse() {
    const today = new Date().toLocaleDateString("sv-SE");
    return courses.find(item => courseHash(item) === location.hash && item.startDate >= today);
}

function showPage() {
    const course = getSelectedCourse();
    const myBookings = location.hash === "#mina-bokningar";
    const hideCatalog = Boolean(course) || myBookings;
    document.querySelector(".intro").hidden = hideCatalog;
    document.querySelector("#kurser").hidden = hideCatalog;
    courseDetails.hidden = !course;

    if (myBookings) {
        document.title = "Mina bokningar | Westcoast Education";
    } else if (course) {
        showCourseDetails(course);
        document.title = course.title + " | Westcoast Education";
        courseDetails.querySelector("h1").focus({ preventScroll: true });
        window.scrollTo(0, 0);
    } else {
        document.title = catalogTitle;
        if (location.hash === "#kurser" || location.hash === "#om-oss") {
            const target = document.querySelector(location.hash);
            requestAnimationFrame(() => target.scrollIntoView());
        }
    }
}

function showCourses() {
    const query = search.value.trim().toLowerCase();
    const today = new Date().toLocaleDateString("sv-SE");

    const matches = courses.filter(course => {
        if (course.startDate < today) return false;
        if (popular.checked && !course.popular) return false;
        if (subject.value && course.subject !== subject.value) return false;
        if (format.value && !course.formats.includes(format.value)) return false;

        return [course.title, course.number, course.subject].some(text =>
            text.toLowerCase().includes(query)
        );
    });

    matches.sort((a, b) => a.startDate.localeCompare(b.startDate));
    courseList.replaceChildren(...matches.map(createCard));
    result.textContent = matches.length === 0
        ? "Inga kurser hittades. Prova ett annat sökord eller rensa filtren."
        : matches.length === 1 ? "1 kurs" : `${matches.length} kurser`;
}

function refreshCatalog(added = getAddedCourses()) {
    courses = [...initialCourses, ...added];
    const selected = subject.value;
    const suggestions = document.querySelector("#subjects");
    const subjects = new Set(courses.map(course => course.subject));
    subject.options.length = 1;
    suggestions.replaceChildren();
    for (const name of [...subjects].sort((a, b) => a.localeCompare(b, "sv"))) {
        subject.add(new Option(name));
        suggestions.append(new Option(name, name));
    }
    subject.value = selected;
    showCourses();
}

filters.addEventListener("input", showCourses);
document.querySelector("#clear-filters").addEventListener("click", () => {
    search.value = "";
    subject.value = "";
    format.value = "";
    popular.checked = false;
    showCourses();
    search.focus();
});

refreshCatalog();
window.addEventListener("storage", event => {
    if (event.key === "westcoast.courses") refreshCatalog();
});
window.addEventListener("hashchange", showPage);
showPage();
