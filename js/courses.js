const initialCourses = [
    {
        number: "JS-101",
        subject: "Programmering",
        startDate: "2027-01-18",
        price: 12500,
        popular: true,
        title: "JavaScript för nybörjare",
        days: 5,
        formats: ["Klassrum", "Distans"],
        image: "javascript",
        description: "Bygg en inköpslista där besökaren kan lägga till varor och bocka av dem. Vi går igenom arrayer, funktioner och klick på sidan."
    },
    {
        number: "PY-101",
        subject: "Programmering",
        startDate: "2027-02-08",
        price: 7500,
        popular: false,
        title: "Kom igång med Python",
        days: 3,
        formats: ["Distans"],
        image: "python",
        description: "Skriv ett program som läser en fil med försäljningssiffror och räknar ut hur mycket varje butik har sålt."
    },
    {
        number: "UX-201",
        subject: "Design",
        startDate: "2027-01-25",
        price: 5900,
        popular: true,
        title: "Prototyper i Figma",
        days: 2,
        formats: ["Klassrum"],
        image: "design",
        description: "Skissa på en bokningssida och bygg en klickbar prototyp. Låt en kurskamrat prova den och använd resultatet för att förbättra sidan."
    },
    {
        number: "SQL-101",
        subject: "Databaser",
        startDate: "2027-03-08",
        price: 6900,
        popular: true,
        title: "SQL från grunden",
        days: 3,
        formats: ["Klassrum", "Distans"],
        image: "database",
        description: "Sök i en webbutiks databas. Vi kopplar ihop beställningar med kunder och tar fram en lista över de mest sålda varorna."
    },
    {
        number: "IT-101",
        subject: "IT-säkerhet",
        startDate: "2027-02-22",
        price: 2900,
        popular: false,
        title: "Säkrare på nätet",
        days: 1,
        formats: ["Distans"],
        image: "security",
        description: "Öva på att känna igen falska mejl och lär dig hur du skyddar dina konton med tvåstegsverifiering."
    },
    {
        number: "JA-201",
        subject: "Programmering",
        startDate: "2027-04-12",
        price: 9900,
        popular: false,
        title: "Objektorientering i Java",
        days: 4,
        formats: ["Klassrum"],
        image: "java",
        description: "Bygg ett litet bibliotekssystem där du kan låna och lämna tillbaka böcker. Vi använder klasser för böcker och låntagare."
    }
];

function getAddedCourses() {
    return JSON.parse(localStorage.getItem("westcoast.courses") || "[]");
}

let courses = initialCourses;
