// PLACE SEARCH (GEOCODING) — OpenStreetMap Nominatim
//
// IMPORTANT — Nominatim usage policy (operations.osmfoundation.org/policies/nominatim):
//   * max 1 request per second for the whole app
//   * NO search-as-you-type / autocomplete  -> we only search when the user
//     presses Enter or clicks the search button
//   * identify the app (the browser sends the Referer automatically)
//   * cache results and show OpenStreetMap attribution
// It is a free shared service, fine for a school demo. For real production
// use, host your own Nominatim or use a provider. Only this base URL needs to
// change to switch services.
const SEARCH_URL = "https://nominatim.openstreetmap.org/search";

// Rough box around San Vicente, Camarines Norte (left, top, right, bottom)
const SAN_VICENTE_VIEWBOX = "122.78,14.16,122.92,13.98";

const MIN_DELAY_MS = 1100;

const cache = new Map();
let lastRequestAt = 0;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const prettify = (value) =>
    String(value || "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

// Convert a Nominatim result into the same shape as your tourist destinations
export const toPlace = (item) => {
    const address = item.address || {};
    const displayParts = String(item.display_name || "").split(",");

    return {
        id: `osm-${item.osm_type}-${item.osm_id}`,
        name: item.name || displayParts[0] || "Unnamed place",
        description: item.display_name || "",
        latitude: Number(item.lat),
        longitude: Number(item.lon),
        category: prettify(item.type || item.category),
        barangay:
            address.suburb ||
            address.village ||
            address.hamlet ||
            address.quarter ||
            address.neighbourhood ||
            "",
        isExternal: true
    };
};

export const searchPlaces = async (query) => {
    const text = String(query || "").trim();
    if (text.length < 3) return [];

    const key = text.toLowerCase();
    if (cache.has(key)) return cache.get(key);

    // Keep at least ~1 second between requests
    const sinceLast = Date.now() - lastRequestAt;
    if (sinceLast < MIN_DELAY_MS) await wait(MIN_DELAY_MS - sinceLast);
    lastRequestAt = Date.now();

    const params = new URLSearchParams({
        q: text,
        format: "jsonv2",
        addressdetails: "1",
        limit: "8",
        countrycodes: "ph",
        viewbox: SAN_VICENTE_VIEWBOX,
        bounded: "1",
        "accept-language": "en"
    });

    let response;

    try {
        response = await fetch(`${SEARCH_URL}?${params.toString()}`);
    } catch (err) {
        throw new Error(
            "Could not reach the search service. Check your internet connection.",
            { cause: err }
        );
    }

    if (response.status === 429) {
        throw new Error(
            "The search service is busy. Please wait a moment and try again."
        );
    }

    if (!response.ok) {
        throw new Error(
            `The search service returned an error (${response.status}).`
        );
    }

    const data = await response.json();

    const places = data
        .map(toPlace)
        .filter(
            (place) =>
                Number.isFinite(place.latitude) &&
                Number.isFinite(place.longitude)
        );

    cache.set(key, places);
    return places;
};
