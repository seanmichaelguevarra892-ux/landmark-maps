import { useEffect, useMemo, useState } from "react";
import { MUNICIPALITY } from "./data/barangays";

import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Popup,
    useMap,
    ZoomControl,
    GeoJSON
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import { getAllTouristSpots } from "./services/touristSpotService";
import { getAllBarangays } from "./services/barangayService";
import BarangayLayer from "./components/BarangayLayer";
import { normalizeName } from "./utils/barangayNames";
import RouteLayer from "./components/RouteLayer";
import { searchPlaces } from "./services/placeSearchService";
import GuestWelcome from "./components/GuestWelcome";
import { hasSeenWelcome, markWelcomeSeen } from "./services/guestService";
import {
    ROUTE_MODES,
    fetchRoute,
    formatDistance,
    formatDuration,
    getDevicePosition
} from "./services/routingService";

import {
    getFavorites,
    saveFavorites,
    getRecentPlaces,
    saveRecentPlace,
    clearRecentPlaces
} from "./services/storageService";

import "./App.css";
import "./routing.css";
import "./search.css";
import "./guest.css";
import "./polish.css";

const SAN_VICENTE_CENTER = [14.1064, 122.8731];

// GET MARKER COLOR BASED ON CATEGORY
const getMarkerColor = (spot) => {
    const category = (spot.category || "").toLowerCase();

    if (category.includes("beach")) {
        return "#0ea5e9";
    }

    if (category.includes("park") || category.includes("nature")) {
        return "#16a34a";
    }

    if (
        category.includes("historical") ||
        category.includes("heritage")
    ) {
        return "#d97706";
    }

    if (
        category.includes("restaurant") ||
        category.includes("food")
    ) {
        return "#e11d48";
    }

    return "#6366f1";
};

// MAP CONTROLLER
function MapController({ target }) {
    const map = useMap();

    useEffect(() => {
        if (target) {
            map.flyTo(target, 16, {
                duration: 1.2
            });
        }
    }, [target, map]);

    return null;
}

function App() {
    const [touristSpots, setTouristSpots] = useState([]);
    const [boundaryData, setBoundaryData] = useState(null);
    // INDIVIDUAL BARANGAY BOUNDARIES
    const [barangayBoundaries, setBarangayBoundaries] = useState(null);
    const [showBarangayBoundaries, setShowBarangayBoundaries] = useState(true);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // BARANGAYS FROM MYSQL DATABASE
    const [barangays, setBarangays] = useState([]);
    const [barangaysLoading, setBarangaysLoading] = useState(true);
    const [barangaysError, setBarangaysError] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [selectedBarangay, setSelectedBarangay] = useState("All");
    const [selectedSpot, setSelectedSpot] = useState(null);
    const [mapTarget, setMapTarget] = useState(SAN_VICENTE_CENTER);
    const [locationMessage, setLocationMessage] = useState("");

    // FAVORITES AND RECENT PLACES
    const [favorites, setFavorites] = useState(() => getFavorites());
    const [recentPlaces, setRecentPlaces] = useState(() => getRecentPlaces());

    // NAVIGATION AND MAP SETTINGS
    const [isDarkMap, setIsDarkMap] = useState(false);
    const [showMapSettings, setShowMapSettings] = useState(false);

    // GUEST WELCOME (SHOWN ON THE FIRST VISIT ONLY)
    const [showGuestInfo, setShowGuestInfo] = useState(
        () => !hasSeenWelcome()
    );

    // MAP PLACE SEARCH (OPENSTREETMAP)
    const [mapSearchResults, setMapSearchResults] = useState(null);
    const [mapSearchLoading, setMapSearchLoading] = useState(false);
    const [mapSearchError, setMapSearchError] = useState("");

    // IN-APP DIRECTIONS
    const [route, setRoute] = useState(null);
    const [routeMode, setRouteMode] = useState("driving");
    const [routeStart, setRouteStart] = useState("me");
    const [routeLoading, setRouteLoading] = useState(false);
    const [routeError, setRouteError] = useState("");
    const [routeNotice, setRouteNotice] = useState("");
    const [showRouteSteps, setShowRouteSteps] = useState(false);


// LOAD BARANGAYS FROM MYSQL
useEffect(() => {
    const loadBarangays = async () => {
        try {
            const data = await getAllBarangays();

            setBarangays(Array.isArray(data) ? data : []);
        } catch (err) {
            setBarangaysError("Unable to load barangays.");
            console.error(err);
        } finally {
            setBarangaysLoading(false);
        }
    };

    loadBarangays();
}, []);


    // LOAD TOURIST SPOTS FROM MYSQL
    useEffect(() => {
        const loadSpots = async () => {
            try {
                const data = await getAllTouristSpots();
                setTouristSpots(Array.isArray(data) ? data : []);
            } catch (err) {
                setError("Unable to load tourist destinations.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadSpots();
    }, []);

    // LOAD SAN VICENTE MUNICIPAL BOUNDARY
useEffect(() => {
    const loadBoundary = async () => {
        try {
            const response = await fetch(
                "/data/san_vicente_barangays.geojson"
            );

            if (!response.ok) {
                throw new Error("Failed to load municipal boundary.");
            }

            const data = await response.json();
            setBoundaryData(data);
        } catch (err) {
            console.error("Boundary loading error:", err);
        }
    };

    loadBoundary();
}, []);

    // LOAD INDIVIDUAL BARANGAY BOUNDARIES
    useEffect(() => {
        const loadBarangayBoundaries = async () => {
            try {
                const response = await fetch(
                    "/data/san_vicente_individual_barangays.geojson"
                );

                if (!response.ok) {
                    throw new Error("Failed to load barangay boundaries.");
                }

                const data = await response.json();
                setBarangayBoundaries(data);
            } catch (err) {
                console.error("Barangay boundary loading error:", err);
            }
        };

        loadBarangayBoundaries();
    }, []);

    // AUTOMATICALLY SAVE FAVORITES
    useEffect(() => {
        saveFavorites(favorites);
    }, [favorites]);

    // GET AVAILABLE CATEGORIES
    const categories = useMemo(() => {
        return [
            "All",
            ...new Set(
                touristSpots
                    .map((spot) => spot.category)
                    .filter(Boolean)
            )
        ];
    }, [touristSpots]);
    

// COUNT TOURIST DESTINATIONS PER BARANGAY
const barangayCounts = useMemo(() => {
    return barangays.map((barangay) => ({
        ...barangay,
        totalDestinations: touristSpots.filter(
            (spot) => spot.barangay === barangay.name
        ).length
    }));
}, [barangays, touristSpots]);


// DESTINATION COUNTS KEYED BY SIMPLIFIED BARANGAY NAME (FOR MAP TOOLTIPS)
const boundaryCounts = useMemo(() => {
    const result = {};
    barangayCounts.forEach((barangay) => {
        result[normalizeName(barangay.name)] = barangay.totalDestinations;
    });
    return result;
}, [barangayCounts]);

// CLICKING A POLYGON SELECTS THE MATCHING DATABASE BARANGAY
const handleBoundaryClick = (geoName) => {
    const match = barangays.find(
        (barangay) =>
            normalizeName(barangay.name) === normalizeName(geoName)
    );

    setSelectedBarangay(match ? match.name : "All");
    setSelectedSpot(null);
};

    // SEARCH AND FILTER
    const filteredSpots = useMemo(() => {
        return touristSpots.filter((spot) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (spot.name || "").toLowerCase().includes(searchText) ||
                (spot.barangay || "").toLowerCase().includes(searchText) ||
                (spot.category || "").toLowerCase().includes(searchText);

            const matchesCategory =
                category === "All" || spot.category === category;

            const isKnownBarangay = barangays.some(
    (barangay) => barangay.name === spot.barangay
);

            const matchesBarangay =
                selectedBarangay === "All" ||
                (selectedBarangay === "Unassigned / Verify"
                    ? !isKnownBarangay
                    : spot.barangay === selectedBarangay);

            return matchesSearch && matchesCategory && matchesBarangay;
        });
    }, [touristSpots, barangays, search, category, selectedBarangay]);

    // ADD OR REMOVE FAVORITES
    const toggleFavorite = (spot) => {
        const alreadyFavorite = favorites.some(
            (item) => item.id === spot.id
        );

        if (alreadyFavorite) {
            setFavorites((previous) =>
                previous.filter((item) => item.id !== spot.id)
            );
        } else {
            setFavorites((previous) => [
                ...previous,
                spot
            ]);
        }
    };

    // SELECT DESTINATION
    const selectDestination = (spot) => {
        const lat = Number(spot.latitude);
        const lng = Number(spot.longitude);

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
            setLocationMessage(
                "This destination has no valid map coordinates."
            );
            return;
        }

        if (
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {
            setLocationMessage(
                "This destination has invalid map coordinates."
            );
            return;
        }

        setLocationMessage("");
        setSelectedSpot(spot);
        setMapTarget([lat, lng]);

        // SAVE TO RECENTLY VIEWED PLACES
        const updatedRecent = saveRecentPlace(spot);
        setRecentPlaces(updatedRecent);
    };

    // USE CURRENT DEVICE LOCATION
    const locateMe = () => {
        if (!navigator.geolocation) {
            setLocationMessage(
                "Your browser does not support location services."
            );
            return;
        }

        setLocationMessage("Finding your current location...");

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const coordinates = [
                    position.coords.latitude,
                    position.coords.longitude
                ];

                setMapTarget(coordinates);
                setSelectedSpot(null);
                setLocationMessage("Your current location was found.");
            },
            (error) => {
                if (error.code === 1) {
                    setLocationMessage("Location permission was denied.");
                } else {
                    setLocationMessage(
                        "Unable to determine your location."
                    );
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    // ONLY SHOW A ROUTE THAT BELONGS TO THE DESTINATION CURRENTLY OPEN
    const activeRoute =
        route && selectedSpot && route.spotId === selectedSpot.id
            ? route
            : null;

    const clearRoute = () => {
        setRoute(null);
        setRouteError("");
        setRouteNotice("");
        setShowRouteSteps(false);
    };

    // CALCULATE AND DRAW A ROUTE TO THE SELECTED DESTINATION
    const getDirections = async (mode = routeMode) => {
        const spot = selectedSpot;
        if (!spot) return;

        const destination = [Number(spot.latitude), Number(spot.longitude)];

        if (!destination.every(Number.isFinite)) {
            setRouteError("This destination has no valid map coordinates.");
            return;
        }

        setRouteLoading(true);
        setRouteError("");
        setRouteNotice("");

        let start = SAN_VICENTE_CENTER;
        let startLabel = "San Vicente town center";

        try {
            if (routeStart === "me") {
                try {
                    start = await getDevicePosition();
                    startLabel = "Your location";
                } catch {
                    setRouteNotice(
                        "Could not get your location, so the route starts from the San Vicente town center."
                    );
                }
            }

            const result = await fetchRoute(start, destination, mode);

            setRoute({
                ...result,
                spotId: spot.id,
                mode,
                start,
                startLabel
            });
            setShowRouteSteps(false);
        } catch (err) {
            setRoute(null);
            setRouteError(err.message);
        } finally {
            setRouteLoading(false);
        }
    };

    // SWITCH TRAVEL MODE (RECALCULATES IF A ROUTE IS ALREADY SHOWN)
    const changeRouteMode = (mode) => {
        setRouteMode(mode);
        if (activeRoute) getDirections(mode);
    };

    // SEARCH THE MAP FOR REAL PLACES (ONLY WHEN THE USER ASKS — NO AUTOCOMPLETE)
    const runMapSearch = async () => {
        const text = search.trim();

        if (text.length < 3) {
            setMapSearchError("Type at least 3 letters to search the map.");
            return;
        }

        setMapSearchLoading(true);
        setMapSearchError("");

        try {
            const places = await searchPlaces(text);
            setMapSearchResults({ query: text, places });
        } catch (err) {
            setMapSearchResults(null);
            setMapSearchError(err.message);
        } finally {
            setMapSearchLoading(false);
        }
    };

    const clearSearch = () => {
        setSearch("");
        setMapSearchResults(null);
        setMapSearchError("");
    };

    const closeGuestInfo = () => {
        markWelcomeSeen();
        setShowGuestInfo(false);
    };

    // REMOVE EVERYTHING THIS GUEST SAVED ON THIS DEVICE
    const clearGuestData = () => {
        setFavorites([]);
        clearRecentPlaces();
        setRecentPlaces([]);
    };

    // RESET MAP
    const resetMap = () => {
        clearRoute();
        setMapTarget(SAN_VICENTE_CENTER);
        setSelectedSpot(null);
        setSelectedBarangay("All");
        setLocationMessage("");
    };

    return (
        <div className={`maps-app ${isDarkMap ? "dark-theme" : ""}`}>

            {/* FIRST-VISIT WELCOME (GUEST MODE) */}
            {showGuestInfo && (
                <GuestWelcome
                    onClose={closeGuestInfo}
                    onClearData={clearGuestData}
                />
            )}

            {/* TOP NAVIGATION */}
            <header className="topbar">

                <div className="brand">
                    <span className="brand-icon">L</span>
                    <span>Landmark Maps</span>
                </div>

                <div className="topbar-location">
                    {MUNICIPALITY.name}, {MUNICIPALITY.province}
                </div>

                <button
                    className="map-settings-button"
                    onClick={() =>
                        setShowMapSettings((previous) => !previous)
                    }
                >
                    ⚙ Map Settings
                </button>

                <button
                    className="location-button"
                    onClick={locateMe}
                >
                    <span>◎</span> My Location
                </button>

            </header>

            {/* MAIN MAP LAYOUT */}
            <main className="maps-layout">

                {/* LEFT SIDEBAR */}
                <aside className="sidebar">

                    {/* SIDEBAR NAVIGATION */}
                    <nav className="sidebar-navigation">

                        <button
                            className="nav-item active"
                            onClick={() => {
                                document
                                    .getElementById("explore-section")
                                    ?.scrollIntoView({ behavior: "smooth" });
                            }}
                        >
                            <span>⌖</span>
                            Explore
                        </button>

                        <button
                            className="nav-item"
                            onClick={() => {
                                document
                                    .getElementById("favorites-section")
                                    ?.scrollIntoView({ behavior: "smooth" });
                            }}
                        >
                            <span>♥</span>
                            Favorites
                        </button>

                        <button
                            className="nav-item"
                            onClick={() => {
                                document
                                    .getElementById("recent-section")
                                    ?.scrollIntoView({ behavior: "smooth" });
                            }}
                        >
                            <span>◷</span>
                            Recently Viewed
                        </button>

                    </nav>

                    <div className="sidebar-heading">
                        <h2>Explore San Vicente</h2>
                        <p>Discover local destinations and places.</p>
                    </div>

                    {/* SEARCH */}
                    <div className="search-box">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search places or barangays"
                            spellCheck={false}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") runMapSearch();
                            }}
                        />

                        {search && (
                            <button
                                onClick={clearSearch}
                                aria-label="Clear search"
                            >
                                ×
                            </button>
                        )}
                    </div>

                    {/* SEARCH THE MAP FOR PLACES OUTSIDE THE DESTINATION LIST */}
                    {search.trim().length >= 3 && (
                        <button
                            className="map-search-button"
                            onClick={runMapSearch}
                            disabled={mapSearchLoading}
                        >
                            {mapSearchLoading
                                ? "Searching the map..."
                                : `🌐 Search the map for “${search.trim()}”`}
                        </button>
                    )}

                    {mapSearchError && (
                        <p className="map-search-error">{mapSearchError}</p>
                    )}

                    {mapSearchResults && (
                        <div className="map-search-results">
                            <h4>
                                Map results ({mapSearchResults.places.length})
                            </h4>

                            {mapSearchResults.places.length === 0 ? (
                                <p className="map-search-empty">
                                    No places found inside San Vicente for “
                                    {mapSearchResults.query}”.
                                </p>
                            ) : (
                                mapSearchResults.places.map((place) => (
                                    <button
                                        key={place.id}
                                        className="map-search-item"
                                        onClick={() =>
                                            selectDestination(place)
                                        }
                                    >
                                        <strong>{place.name}</strong>
                                        <small>
                                            {[place.category, place.barangay]
                                                .filter(Boolean)
                                                .join(" · ") ||
                                                "San Vicente"}
                                        </small>
                                    </button>
                                ))
                            )}

                            <small className="map-search-credit">
                                Search by OpenStreetMap Nominatim · ©
                                OpenStreetMap contributors
                            </small>
                        </div>
                    )}

                    {/* CATEGORY FILTER */}
                    <div className="filter-section">
                        <label htmlFor="category">Category</label>

                        <select
                            id="category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            {categories.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>


{/* BARANGAY EXPLORER */}
<div className="barangay-explorer">

    <div className="barangay-explorer-heading">
        <div>
            <h3>Explore Barangays</h3>
            <p>Discover destinations by location.</p>
        </div>

        <span>{barangays.length}</span>
    </div>

    <button
        className={`barangay-explorer-item ${
            selectedBarangay === "All" ? "active" : ""
        }`}
        onClick={() => {
            setSelectedBarangay("All");
            setSelectedSpot(null);
        }}
    >
        <span className="barangay-name">
            All Barangays
        </span>

        <span className="barangay-count">
            {touristSpots.length}
        </span>
    </button>

    {barangayCounts.map((barangay) => (
        <button
            key={barangay.id}
            className={`barangay-explorer-item ${
                selectedBarangay === barangay.name
                    ? "active"
                    : ""
            }`}
            onClick={() => {
                setSelectedBarangay(barangay.name);
                setSelectedSpot(null);
            }}
        >
            <span className="barangay-name">
                {barangay.name}
            </span>

            <span className="barangay-count">
                {barangay.totalDestinations}
            </span>
        </button>
    ))}

</div>

{/* BARANGAY FILTER */}
<div className="filter-section">
    <label htmlFor="barangay">
        Filter by Barangay
    </label>

    <select
        id="barangay"
        value={selectedBarangay}
        onChange={(e) =>
            setSelectedBarangay(e.target.value)
        }
    >
        <option value="All">All Barangays</option>

        {barangays.map((barangay) => (
            <option
                key={barangay.id}
                value={barangay.name}
            >
                {barangay.name}
            </option>
        ))}

        <option value="Unassigned / Verify">
            Unassigned / Verify
        </option>
    </select>

    {barangaysLoading && (
        <small>Loading barangays...</small>
    )}

    {!barangaysLoading && barangaysError && (
        <small className="error-message">
            {barangaysError}
        </small>
    )}
</div>


                    {/* TOURIST DESTINATIONS */}
                    <div
                        className="destination-heading"
                        id="explore-section"
                    >
                        <h3>Tourist Destinations</h3>
                        <span>{filteredSpots.length}</span>
                    </div>

                    <div className="destination-list">

                        {loading && (
                            <p className="sidebar-message">
                                Loading destinations...
                            </p>
                        )}

                        {!loading && error && (
                            <p className="error-message">{error}</p>
                        )}

                        {!loading &&
                            !error &&
                            filteredSpots.length === 0 && (
                                <p className="sidebar-message">
                                    No destinations found.
                                </p>
                            )}

                        {!loading &&
                            !error &&
                            filteredSpots.map((spot) => (
                                <button
                                    className={`destination-item ${
                                        selectedSpot?.id === spot.id
                                            ? "selected"
                                            : ""
                                    }`}
                                    key={spot.id}
                                    onClick={() =>
                                        selectDestination(spot)
                                    }
                                >
                                    <span className="place-icon">📍</span>

                                    <span className="destination-info">
                                        <strong>{spot.name}</strong>
                                        <small>
                                            {spot.barangay || "San Vicente"}
                                            {" · "}
                                            {spot.category ||
                                                "Tourist destination"}
                                        </small>
                                    </span>
                                </button>
                            ))}

                    </div>

                    {/* FAVORITES SECTION */}
                    <div
                        className="destination-heading"
                        id="favorites-section"
                    >
                        <h3>♥ Favorite Places</h3>
                        <span>{favorites.length}</span>
                    </div>

                    <div className="destination-list secondary-list">

                        {favorites.length === 0 ? (
                            <p className="sidebar-message">
                                No favorite places saved yet. Tap ♥ Add to Favorites on any destination. Favorites are saved on this device, no account needed.
                            </p>
                        ) : (
                            favorites.map((spot) => (
                                <button
                                    className="destination-item"
                                    key={spot.id}
                                    onClick={() =>
                                        selectDestination(spot)
                                    }
                                >
                                    <span className="place-icon">♥</span>

                                    <span className="destination-info">
                                        <strong>{spot.name}</strong>
                                        <small>
                                            {spot.barangay || "San Vicente"}
                                        </small>
                                    </span>
                                </button>
                            ))
                        )}

                    </div>

                    {/* RECENTLY VIEWED SECTION */}
                    <div
                        className="destination-heading"
                        id="recent-section"
                    >
                        <h3>Recently Viewed</h3>
                        <span>{recentPlaces.length}</span>
                    </div>

                    <div className="destination-list secondary-list">

                        {recentPlaces.length === 0 ? (
                            <p className="sidebar-message">
                                No recently viewed places.
                            </p>
                        ) : (
                            recentPlaces.map((spot) => (
                                <button
                                    className="destination-item"
                                    key={spot.id}
                                    onClick={() =>
                                        selectDestination(spot)
                                    }
                                >
                                    <span className="place-icon">◷</span>

                                    <span className="destination-info">
                                        <strong>{spot.name}</strong>
                                        <small>
                                            {spot.barangay || "San Vicente"}
                                        </small>
                                    </span>
                                </button>
                            ))
                        )}

                    </div>

                    {/* SIDEBAR FOOTER */}
                    <div className="sidebar-footer">
                        <button onClick={resetMap}>
                            ⌖ Reset map
                        </button>
                    </div>

                </aside>

                {/* MAP AREA */}
                <section className="map-area">

                    <MapContainer
                        center={SAN_VICENTE_CENTER}
                        zoom={13}
                        scrollWheelZoom={true}
                        zoomControl={false}
                        className="leaflet-map"
                    >
                        <ZoomControl position="bottomright" />
                        {/* LIGHT AND DARK MAP TILES — NO API KEY REQUIRED */}
<TileLayer
    key={isDarkMap ? "dark-map" : "light-map"}
    attribution={
        isDarkMap
            ? '&copy; OpenStreetMap contributors &copy; CARTO'
            : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
    url={
        isDarkMap
            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    }
/>

                        {/* SAN VICENTE MUNICIPAL BOUNDARY */}
{boundaryData && (
    <GeoJSON
        data={boundaryData}
        style={() => ({
            color: "#dc2626",
            weight: 3,
            opacity: 0.95,
            fillColor: "#dc2626",
            fillOpacity: 0.02,
            dashArray: "8 8"
        })}
    />
)}

                        {/* INDIVIDUAL BARANGAY BOUNDARIES */}
                        {showBarangayBoundaries && (
                            <BarangayLayer
                                data={barangayBoundaries}
                                selectedBarangay={selectedBarangay}
                                counts={boundaryCounts}
                                isDarkMap={isDarkMap}
                                onSelectBarangay={handleBoundaryClick}
                            />
                        )}

                        {/* ROUTE TO THE SELECTED DESTINATION */}
                        <RouteLayer route={activeRoute} />

                        <MapController target={mapTarget} />

                        {/* TOURIST DESTINATION MARKERS */}
                        {filteredSpots.map((spot) => {
                            const lat = Number(spot.latitude);
                            const lng = Number(spot.longitude);

                            if (
                                !Number.isFinite(lat) ||
                                !Number.isFinite(lng) ||
                                lat < -90 ||
                                lat > 90 ||
                                lng < -180 ||
                                lng > 180
                            ) {
                                return null;
                            }

                            return (
                                <CircleMarker
                                    key={spot.id}
                                    center={[lat, lng]}
                                    radius={9}
                                    pathOptions={{
                                        color: "#ffffff",
                                        weight: 2,
                                        fillColor: getMarkerColor(spot),
                                        fillOpacity: 0.95
                                    }}
                                    eventHandlers={{
                                        click: () => {
                                            selectDestination(spot);
                                        }
                                    }}
                                >
                                    <Popup>
                                        <div className="map-popup">
                                            <strong>{spot.name}</strong>

                                            <p>
                                                {spot.description ||
                                                    "Tourist destination in San Vicente."}
                                            </p>

                                            <small>
                                                {spot.barangay ||
                                                    "San Vicente"}
                                            </small>
                                        </div>
                                    </Popup>
                                </CircleMarker>
                            );
                        })}

                        {/* PIN FOR A PLACE FOUND THROUGH MAP SEARCH */}
                        {selectedSpot?.isExternal && (
                            <CircleMarker
                                center={[
                                    Number(selectedSpot.latitude),
                                    Number(selectedSpot.longitude)
                                ]}
                                radius={10}
                                pathOptions={{
                                    color: "#ffffff",
                                    weight: 3,
                                    fillColor: "#f97316",
                                    fillOpacity: 1
                                }}
                            />
                        )}

                    </MapContainer>

                    {/* MAP SETTINGS PANEL */}
                    {showMapSettings && (
                        <div className="map-settings-panel">

                            <div className="settings-header">
                                <h3>Map Settings</h3>

                                <button
                                    onClick={() =>
                                        setShowMapSettings(false)
                                    }
                                    aria-label="Close map settings"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="settings-group">
                                <h4>Map Appearance</h4>

                                <button
                                    className={`map-style-option ${
                                        !isDarkMap ? "selected" : ""
                                    }`}
                                    onClick={() => setIsDarkMap(false)}
                                >
                                    ☀ Light Map
                                    {!isDarkMap && <span>✓</span>}
                                </button>

                                <button
                                    className={`map-style-option ${
                                        isDarkMap ? "selected" : ""
                                    }`}
                                    onClick={() => setIsDarkMap(true)}
                                >
                                    ☾ Dark Map
                                    {isDarkMap && <span>✓</span>}
                                </button>
                            </div>

                            <div className="settings-group">
                                <h4>Map Layers</h4>

                                <button
                                    className={`map-style-option ${
                                        showBarangayBoundaries
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        setShowBarangayBoundaries(
                                            (previous) => !previous
                                        )
                                    }
                                >
                                    ▦ Barangay Boundaries
                                    {showBarangayBoundaries && <span>✓</span>}
                                </button>
                            </div>

                            <div className="settings-group">
                                <h4>Help</h4>

                                <button
                                    className="map-style-option"
                                    onClick={() => {
                                        setShowMapSettings(false);
                                        setShowGuestInfo(true);
                                    }}
                                >
                                    ℹ How to use this map
                                </button>
                            </div>

                        </div>
                    )}


{/* MAP LEGEND */}
<div className="map-legend">

    <h4>Map Legend</h4>

    <div className="legend-item">
        <span
            className="legend-marker"
            style={{ backgroundColor: "#0ea5e9" }}
        ></span>
        <span>Beach</span>
    </div>

    <div className="legend-item">
        <span
            className="legend-marker"
            style={{ backgroundColor: "#16a34a" }}
        ></span>
        <span>Park / Nature</span>
    </div>

    <div className="legend-item">
        <span
            className="legend-marker"
            style={{ backgroundColor: "#d97706" }}
        ></span>
        <span>Historical / Heritage</span>
    </div>

    <div className="legend-item">
        <span
            className="legend-marker"
            style={{ backgroundColor: "#e11d48" }}
        ></span>
        <span>Restaurant / Food</span>
    </div>

    <div className="legend-item">
        <span
            className="legend-marker"
            style={{ backgroundColor: "#6366f1" }}
        ></span>
        <span>Other Destinations</span>
    </div>

</div>


                    {/* MAP OVERLAY */}
                    <div className="map-label">
                        <span className="live-dot"></span>
                        {MUNICIPALITY.name}, {MUNICIPALITY.province}
                    </div>

                    <button
                        className="map-reset-button"
                        onClick={resetMap}
                        title="Return to San Vicente"
                    >
                        ⌖
                    </button>

                    {locationMessage && (
                        <div className="location-message">
                            {locationMessage}
                        </div>
                    )}

                    {/* SELECTED DESTINATION PANEL */}
                    {selectedSpot && (
                        <div className="selected-place-panel">

                            <button
                                className="close-panel"
                                onClick={() => setSelectedSpot(null)}
                                aria-label="Close destination details"
                            >
                                ×
                            </button>

                            <small>
                                {selectedSpot.isExternal
                                    ? "PLACE FROM MAP SEARCH"
                                    : "TOURIST DESTINATION"}
                            </small>

                            {/* DESTINATION IMAGE */}
                            {selectedSpot.image ? (
                                <img
                                    className="destination-detail-image"
                                    src={selectedSpot.image}
                                    alt={selectedSpot.name}
                                    onError={(e) => {
                                        e.currentTarget.style.display =
                                            "none";
                                    }}
                                />
                            ) : selectedSpot.isExternal ? null : (
                                <div className="destination-image-placeholder">
                                    <span>📍</span>
                                    <p>
                                        Destination photograph unavailable
                                    </p>
                                </div>
                            )}

                            {/* DESTINATION INFORMATION */}
                            <h3>{selectedSpot.name}</h3>

                            <p className="destination-description">
                                {selectedSpot.description ||
                                    "No description available for this destination."}
                            </p>

                            {/* DESTINATION LOCATION */}
                            <div className="destination-detail-info">

                                <div className="detail-info-item">
                                    <span className="detail-info-icon">
                                        📍
                                    </span>

                                    <div>
                                        <small>BARANGAY</small>
                                        <strong>
                                            {selectedSpot.barangay ||
                                                "Not specified"}
                                        </strong>
                                    </div>
                                </div>

                                <div className="detail-info-item">
                                    <span className="detail-info-icon">
                                        🏷️
                                    </span>

                                    <div>
                                        <small>CATEGORY</small>
                                        <strong>
                                            {selectedSpot.category ||
                                                "Not specified"}
                                        </strong>
                                    </div>
                                </div>

                            </div>

                            {/* FAVORITE BUTTON */}
                            <button
                                className="favorite-button"
                                onClick={() =>
                                    toggleFavorite(selectedSpot)
                                }
                            >
                                {favorites.some(
                                    (item) => item.id === selectedSpot.id
                                )
                                    ? "♥ Remove from Favorites"
                                    : "♡ Add to Favorites"}
                            </button>

                            {/* DIRECTIONS */}
                            <div className="route-section">
                                <h4>Directions</h4>

                                <div className="route-modes">
                                    {ROUTE_MODES.map((mode) => (
                                        <button
                                            key={mode.value}
                                            className={`route-mode ${
                                                routeMode === mode.value
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                changeRouteMode(mode.value)
                                            }
                                            disabled={routeLoading}
                                        >
                                            {mode.icon} {mode.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="route-start">
                                    <label htmlFor="route-start-select">
                                        Start from
                                    </label>
                                    <select
                                        id="route-start-select"
                                        value={routeStart}
                                        onChange={(event) =>
                                            setRouteStart(event.target.value)
                                        }
                                    >
                                        <option value="me">
                                            My location
                                        </option>
                                        <option value="town">
                                            San Vicente town center
                                        </option>
                                    </select>
                                </div>

                                <button
                                    className="directions-button"
                                    onClick={() => getDirections()}
                                    disabled={routeLoading}
                                >
                                    {routeLoading
                                        ? "Finding route..."
                                        : activeRoute
                                          ? "Update route"
                                          : "Show route on map"}
                                </button>

                                {routeError && (
                                    <p className="route-error">
                                        {routeError}
                                    </p>
                                )}

                                {routeNotice && (
                                    <p className="route-notice">
                                        {routeNotice}
                                    </p>
                                )}

                                {activeRoute && (
                                    <div className="route-summary">
                                        <div className="route-summary-main">
                                            <strong>
                                                {formatDuration(
                                                    activeRoute.duration
                                                )}
                                            </strong>
                                            <span>
                                                {formatDistance(
                                                    activeRoute.distance
                                                )}
                                            </span>
                                        </div>

                                        <small>
                                            From {activeRoute.startLabel}
                                        </small>

                                        <div className="route-links">
                                            <button
                                                className="route-link"
                                                onClick={() =>
                                                    setShowRouteSteps(
                                                        (previous) =>
                                                            !previous
                                                    )
                                                }
                                            >
                                                {showRouteSteps
                                                    ? "Hide steps"
                                                    : "Show steps"}
                                            </button>

                                            <button
                                                className="route-link"
                                                onClick={clearRoute}
                                            >
                                                Clear route
                                            </button>
                                        </div>

                                        {showRouteSteps && (
                                            <ol className="route-steps">
                                                {activeRoute.steps.map(
                                                    (step, index) => (
                                                        <li key={index}>
                                                            {step.text}{" "}
                                                            <span>
                                                                (
                                                                {formatDistance(
                                                                    step.distance
                                                                )}
                                                                )
                                                            </span>
                                                        </li>
                                                    )
                                                )}
                                            </ol>
                                        )}
                                    </div>
                                )}

                                <button
                                    className="route-external"
                                    onClick={() => {
                                        const lat = selectedSpot.latitude;
                                        const lng = selectedSpot.longitude;

                                        window.open(
                                            `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
                                            "_blank",
                                            "noopener,noreferrer"
                                        );
                                    }}
                                >
                                    Open in Google Maps ↗
                                </button>
                            </div>

                        </div>
                    )}

                </section>

            </main>

        </div>
    );
}

export default App;
