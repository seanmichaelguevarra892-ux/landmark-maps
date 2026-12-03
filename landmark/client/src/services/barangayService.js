
const API_URL = "/api/barangays";

export const getAllBarangays = async () => {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch barangays.");
        }

        const result = await response.json();

        return result.data;
    } catch (error) {
        console.error("Get barangays error:", error.message);
        throw error;
    }
};
