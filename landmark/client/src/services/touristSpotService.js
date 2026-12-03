const API_URL = "/api/tourist-spots";

// GET ALL TOURIST SPOTS
export const getAllTouristSpots = async () => {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch tourist spots.");
        }

        const result = await response.json();

        return result.data;

    } catch (error) {
        console.error("Get tourist spots error:", error.message);
        throw error;
    }
};

// GET ONE TOURIST SPOT BY ID
export const getTouristSpotById = async (id) => {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Failed to fetch tourist spot.");
        }

        const result = await response.json();

        return result.data;

    } catch (error) {
        console.error("Get tourist spot by ID error:", error.message);
        throw error;
    }
};
