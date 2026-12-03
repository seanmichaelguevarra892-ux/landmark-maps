// GUEST MODE — the map never asks anyone to log in.
// Favorites and recently viewed places are saved in this browser only.
const WELCOME_KEY = "landmarkGuestWelcomeSeen";

export const hasSeenWelcome = () => {
    try {
        return localStorage.getItem(WELCOME_KEY) === "yes";
    } catch {
        // Storage can be blocked (for example in private browsing)
        return false;
    }
};

export const markWelcomeSeen = () => {
    try {
        localStorage.setItem(WELCOME_KEY, "yes");
    } catch {
        // Ignore: the welcome card will simply show again next visit
    }
};
