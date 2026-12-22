const courseList = document.querySelector("#course-list");
const cardTemplate = document.querySelector("#course-card");
const filters = document.querySelector("#filters");
const search = document.querySelector("#search");
const subject = document.querySelector("#subject");
const format = document.querySelector("#format");
const popular = document.querySelector("#popular");
const result = document.querySelector("#result");

function createCard(course) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    const duration = course.days === 1 ? "1 dag" : `${course.days} dagar`;
    const start = new Date(course.startDate + "T00:00").toLocaleDateString("sv-SE", { dateStyle: "long" });

    card.querySelector(".image").classList.add(course.image);
    card.querySelector(".number").textContent = course.number + " · " + course.subject;
    card.querySelector("h3").textContent = course.title;
    card.querySelector(".facts").textContent = duration + " · " + course.formats.join(" / ");
    card.querySelector(".start").textContent = `Start ${start} · ${course.price.toLocaleString("sv-SE")} kr`;
    card.querySelector("details p").textContent = course.description;
    return card;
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

const subjects = new Set(courses.map(course => course.subject));
for (const name of [...subjects].sort((a, b) => a.localeCompare(b, "sv"))) {
    subject.add(new Option(name));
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

showCourses();
