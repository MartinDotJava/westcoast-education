const bookButton = document.querySelector("#book-course");
const bookingStatus = document.querySelector("#booking-status");
const bookingDialog = document.querySelector("#booking-dialog");
const bookingForm = document.querySelector("#booking-form");
const bookingError = document.querySelector("#booking-error");
const bookingHistory = document.querySelector("#mina-bokningar");
const bookingList = document.querySelector("#booking-list");
const bookingLink = document.querySelector('a[href="#mina-bokningar"]');
let pendingBooking = null;

function getBookings() {
    return JSON.parse(localStorage.getItem("westcoast.bookings") || "[]");
}

function findBooking(bookings, user, course) {
    return bookings.find(booking =>
        booking.studentEmail === user.email &&
        booking.courseNumber === course.number &&
        booking.startDate === course.startDate
    );
}

function createBookingItem(booking) {
    const item = document.querySelector("#booking-item").content.firstElementChild.cloneNode(true);
    const course = courses.find(entry => entry.number === booking.courseNumber);
    item.querySelector(".number").textContent = booking.courseNumber;
    item.querySelector("strong").textContent = booking.courseTitle ?? course?.title ?? "Tidigare kurs";
    item.querySelector(".date").textContent = formatDate(booking.startDate);
    item.querySelector(".format").textContent = booking.format;
    return item;
}

function updateHistory(user) {
    const isStudent = user?.role === "student";
    bookingLink.hidden = !isStudent;
    bookingHistory.hidden = true;
    bookingList.replaceChildren();
    if (location.hash !== bookingLink.hash) return;

    if (!isStudent) {
        location.replace("#kurser");
        return;
    }

    const ownBookings = getBookings()
        .filter(booking => booking.studentEmail === user.email)
        .sort((a, b) => a.startDate.localeCompare(b.startDate));
    document.querySelector("#no-bookings").hidden = ownBookings.length > 0;
    bookingList.append(...ownBookings.map(createBookingItem));
    bookingHistory.hidden = false;
    bookingHistory.querySelector("h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
}

function updateBooking() {
    bookingDialog.close();
    const course = getSelectedCourse();
    const user = getCurrentUser();
    updateHistory(user);
    bookingStatus.textContent = "";
    bookButton.hidden = true;
    if (!course) return;

    const formatChoices = courseDetails.querySelector("fieldset");
    if (formatChoices.disabled && !user) showCourseDetails(course);
    formatChoices.disabled = false;
    if (user?.role === "admin") {
        bookingStatus.textContent = "Endast elever kan boka kurser.";
        return;
    }

    const booking = user && findBooking(getBookings(), user, course);
    if (booking) {
        formatChoices.disabled = true;
        for (const radio of formatChoices.elements) {
            radio.checked = radio.value === booking.format;
        }
        bookingStatus.textContent = `Kursen är bokad (${booking.format}).`;
        return;
    }

    bookButton.hidden = false;
    bookButton.textContent = user ? "Boka kurs" : "Logga in för att boka";
}

bookButton.addEventListener("click", () => {
    const user = getCurrentUser();
    if (!user) {
        accountButton.click();
        return;
    }

    const course = getSelectedCourse();
    if (user.role !== "student" || !course || findBooking(getBookings(), user, course)) {
        updateBooking();
        return;
    }

    const selected = courseDetails.querySelector("input[name=course-format]:checked")?.value;
    if (!course.formats.includes(selected)) {
        bookingStatus.textContent = "Välj en tillgänglig kursform.";
        return;
    }

    pendingBooking = {
        studentEmail: user.email,
        courseNumber: course.number,
        courseTitle: course.title,
        startDate: course.startDate,
        format: selected
    };
    document.querySelector("#booking-summary").textContent =
        `${course.title} · ${selected} · ${course.startDate} · ${course.price.toLocaleString("sv-SE")} kr`;
    bookingStatus.textContent = "";
    bookingError.textContent = "";
    bookingForm.elements.fullName.value = user.name;
    bookingForm.elements.email.value = user.email;
    bookingDialog.showModal();
});

function validateContact({ name, address, mobile }) {
    if (!/^\p{L}[\p{L}\p{M} .’'-]*$/u.test(name)) return "Skriv ditt namn.";
    if (!/\p{L}.*\b\d{3} ?\d{2}\b.*\p{L}/u.test(address)) {
        return "Ange en faktureringsadress med gata, femsiffrigt postnummer och ort.";
    }
    const phone = mobile.replace(/[ -]/g, "");
    if (!/^(0|\+46)7[02369]\d{7}$/.test(phone) && !/^\+(?!46)[1-9]\d{7,14}$/.test(phone)) {
        return "Ange ett giltigt mobilnummer. Använd landskod för utländska nummer.";
    }
}

bookingForm.addEventListener("submit", event => {
    event.preventDefault();
    const user = getCurrentUser();
    const course = getSelectedCourse();
    if (!bookingDialog.open || !pendingBooking || user?.role !== "student" ||
        user.email !== pendingBooking.studentEmail || course?.number !== pendingBooking.courseNumber ||
        course.startDate !== pendingBooking.startDate || !course.formats.includes(pendingBooking.format)) {
        updateBooking();
        return;
    }

    const inputs = bookingForm.elements;
    const contact = {
        name: inputs.fullName.value.trim(),
        address: inputs.address.value.trim(),
        email: inputs.email.value.trim(),
        mobile: inputs.mobile.value.trim()
    };
    const error = validateContact(contact);
    if (error) {
        bookingError.textContent = error;
        return;
    }

    try {
        const bookings = getBookings();
        if (!findBooking(bookings, user, course)) {
            bookings.push({ ...pendingBooking, ...contact });
            localStorage.setItem("westcoast.bookings", JSON.stringify(bookings));
        }
    } catch {
        bookingError.textContent = "Bokningen kunde inte sparas. Kontrollera webbläsarens lagring.";
        return;
    }
    updateBooking();
});

document.querySelector("#cancel-booking").addEventListener("click", () => bookingDialog.close());
bookingDialog.addEventListener("close", () => {
    pendingBooking = null;
    document.querySelector("#booking-summary").textContent = "";
    bookingForm.reset();
});

document.addEventListener("accountchange", updateBooking);
window.addEventListener("hashchange", updateBooking);
window.addEventListener("pageshow", event => {
    if (event.persisted) updateAccount();
});
updateBooking();
