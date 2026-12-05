/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. Dates from the API ("2010-09-07" or
 * "2010-09-07T00:00:00.000Z") are read as calendar dates (no time-zone shift); readable format "Sep 7, 2010";
 * age of a pet.
 */
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad(value) {
    return String(value).padStart(2, '0');
}

// Calendar date parts { year, month (1-12), day } of an API value, or null.
function dateParts(value) {
    if (!value) {
        return null;
    }
    const match = ISO_DATE.exec(String(value));
    if (match) {
        return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return null;
    }
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

// Today's date in the user's time zone, as used by <input type="date">.
export function today() {
    const now = new Date();
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function formatDate(value) {
    const parts = dateParts(value);
    return parts ? `${MONTHS[parts.month - 1]} ${parts.day}, ${parts.year}` : '';
}

export function toDateInputValue(value) {
    const parts = dateParts(value);
    return parts ? `${parts.year}-${pad(parts.month)}-${pad(parts.day)}` : '';
}

// Full years between the given date and today, or null.
export function ageInYears(value) {
    const parts = dateParts(value);
    if (!parts) {
        return null;
    }
    const now = new Date();
    let age = now.getFullYear() - parts.year;
    if (now.getMonth() + 1 < parts.month || (now.getMonth() + 1 === parts.month && now.getDate() < parts.day)) {
        age -= 1;
    }
    return age >= 0 ? age : null;
}

// Newest first, by calendar date ("yyyy-mm-dd" strings sort chronologically).
export function byDateDescending(a, b) {
    return toDateInputValue(b.date).localeCompare(toDateInputValue(a.date));
}
