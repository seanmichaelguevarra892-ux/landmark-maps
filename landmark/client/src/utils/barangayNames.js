// Some datasets add extra text in brackets, e.g.
// "Poblacion District I (Silangan/Bgy. 1)" or "San Jose (Iraya Norte)".
// Remove it so the name matches the database ("Poblacion District I").
export const cleanName = (value) =>
    String(value || "").replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();

// "Man-Ogob" and "Man-ogob" should match, so compare simplified names
export const normalizeName = (value) =>
    cleanName(value).toLowerCase().replace(/[^a-z0-9]/g, "");

// Different datasets use different property names for the barangay name
const NAME_KEYS = ["ADM4_EN", "adm4_en", "name", "barangay", "brgy_name", "NAME_3"];

export const getFeatureName = (feature) => {
    const props = feature?.properties || {};
    for (const key of NAME_KEYS) {
        if (props[key]) return props[key];
    }
    return "Barangay";
};
