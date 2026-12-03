// ROUTING SERVICE — uses the free public OSRM servers hosted by FOSSGIS.
// No API key needed. These servers are meant for light use (fine for a demo)
// and have no uptime guarantee.
const ROUTING_SERVERS = {
    driving: "https://routing.openstreetmap.de/routed-car/route/v1/driving",
    walking: "https://routing.openstreetmap.de/routed-foot/route/v1/driving",
    cycling: "https://routing.openstreetmap.de/routed-bike/route/v1/driving"
};

export const ROUTE_MODES = [
    { value: "driving", icon: "🚗", label: "Drive" },
    { value: "walking", icon: "🚶", label: "Walk" },
    { value: "cycling", icon: "🚲", label: "Cycle" }
];

const DIRECTION_TEXT = {
    left: "left",
    right: "right",
    "slight left": "slightly left",
    "slight right": "slightly right",
    "sharp left": "sharply left",
    "sharp right": "sharply right"
};

// TURN OSRM'S MANEUVER DATA INTO A SHORT READABLE INSTRUCTION
export const describeStep = (step) => {
    const maneuver = step.maneuver || {};
    const direction = DIRECTION_TEXT[maneuver.modifier] || "";
    const onto = step.name ? ` onto ${step.name}` : "";
    const on = step.name ? ` on ${step.name}` : "";

    switch (maneuver.type) {
        case "depart":
            return step.name ? `Start on ${step.name}` : "Start your trip";
        case "arrive":
            return "Arrive at your destination";
        case "turn":
        case "end of road":
            return direction
                ? `Turn ${direction}${onto}`
                : `Go straight${on}`;
        case "continue":
            return direction
                ? `Continue ${direction}${onto}`
                : `Continue straight${on}`;
        case "fork":
            return direction
                ? `Keep ${direction}${onto}`
                : `Keep straight${on}`;
        case "merge":
            return `Merge${onto}`;
        case "on ramp":
        case "off ramp":
            return `Take the ramp${onto}`;
        case "roundabout":
        case "rotary":
        case "roundabout turn":
            return maneuver.exit
                ? `At the roundabout, take exit ${maneuver.exit}${onto}`
                : `Enter the roundabout${onto}`;
        default:
            return `Continue${onto}`;
    }
};

export const formatDistance = (meters) => {
    if (!Number.isFinite(meters)) return "";
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)} km`;
};

export const formatDuration = (seconds) => {
    if (!Number.isFinite(seconds)) return "";
    const minutes = Math.max(1, Math.round(seconds / 60));
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
};

// ASK THE BROWSER FOR THE DEVICE LOCATION ([lat, lng])
export const getDevicePosition = () =>
    new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Geolocation is not supported."));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) =>
                resolve([
                    position.coords.latitude,
                    position.coords.longitude
                ]),
            reject,
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
    });

// FETCH A ROUTE. from / to ARE [lat, lng]
export const fetchRoute = async (from, to, mode = "driving") => {
    const baseUrl = ROUTING_SERVERS[mode] || ROUTING_SERVERS.driving;

    // OSRM EXPECTS longitude,latitude
    const url =
        `${baseUrl}/${from[1]},${from[0]};${to[1]},${to[0]}` +
        "?overview=full&geometries=geojson&steps=true";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    let response;

    try {
        response = await fetch(url, { signal: controller.signal });
    } catch (err) {
        if (err.name === "AbortError") {
            throw new Error("The routing service took too long to respond.", {
                cause: err
            });
        }
        throw new Error(
            "Could not reach the routing service. Check your internet connection.",
            { cause: err }
        );
    } finally {
        clearTimeout(timer);
    }

    if (!response.ok) {
        throw new Error(
            `The routing service returned an error (${response.status}).`
        );
    }

    const data = await response.json();

    if (data.code === "NoRoute" || !data.routes?.length) {
        throw new Error(
            "No route could be found between these two points for this travel mode."
        );
    }

    if (data.code !== "Ok") {
        throw new Error("The routing service could not calculate a route.");
    }

    const route = data.routes[0];

    return {
        coordinates: route.geometry.coordinates.map(([lng, lat]) => [
            lat,
            lng
        ]),
        distance: route.distance,
        duration: route.duration,
        steps: route.legs
            .flatMap((leg) => leg.steps)
            .map((step) => ({
                text: describeStep(step),
                distance: step.distance
            }))
    };
};
