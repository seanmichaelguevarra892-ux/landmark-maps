
const FAVORITES_KEY = "sanVicenteFavorites";
const RECENT_KEY = "sanVicenteRecentPlaces";

// GET SAVED FAVORITES
export const getFavorites = () => {
    try {
        return JSON.parse(
            localStorage.getItem(FAVORITES_KEY)
        ) || [];
    } catch (error) {
        console.error("Unable to load favorites:", error);
        return [];
    }
};

// SAVE FAVORITES
export const saveFavorites = (favorites) => {
    localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(favorites)
    );
};

// GET RECENT PLACES
export const getRecentPlaces = () => {
    try {
        return JSON.parse(
            localStorage.getItem(RECENT_KEY)
        ) || [];
    } catch (error) {
        console.error("Unable to load recent places:", error);
        return [];
    }
};

// SAVE RECENT PLACES
export const saveRecentPlace = (spot) => {
    const recent = getRecentPlaces();

    const updatedRecent = [
        spot,
        ...recent.filter((item) => item.id !== spot.id)
    ].slice(0, 20);

    localStorage.setItem(
        RECENT_KEY,
        JSON.stringify(updatedRecent)
    );

    return updatedRecent;
};

// CLEAR RECENT PLACES
export const clearRecentPlaces = () => {
    localStorage.removeItem(RECENT_KEY);
};
