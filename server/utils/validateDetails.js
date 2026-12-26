// Reject blank or repetitive submissions. These checks cannot establish truth.
function validateDetails(body) {
    const { title, description, location } = body || {};
    const fields = [title, description, location];
    if (fields.some(value => typeof value !== "string")) {
        return null;
    }

    const clean = fields.map(value => value.trim());
    const [heading, details, place] = clean;
    if (
        heading.length < 3 || heading.length > 100 ||
        details.length < 10 || details.length > 2000 ||
        place.length < 2 || place.length > 200
    ) {
        return null;
    }

    // Unicode letters include local names such as Ilidža and Baščaršija.
    const words = details.toLowerCase().match(/\p{L}+/gu) ?? [];
    if (new Set(words).size < 3 || clean.some(value => !/\p{L}/u.test(value))) {
        return null;
    }
    if (/^(.)\1+$/iu.test(heading) || /^(.)\1+$/iu.test(place)) {
        return null;
    }

    return { title: heading, description: details, location: place };
}

module.exports = validateDetails;
