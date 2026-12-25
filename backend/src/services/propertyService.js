import api from "./api";

export async function fetchProperties() {
    const response = await api.get("/properties");

    if (
        response.data?.success !== true ||
        !Array.isArray(response.data.data)
    ) {
        throw new Error("Invalid property API response");
    }

    return response.data.data;
}

export async function fetchPropertyById(id) {
    const response = await api.get(`/properties/${id}`);

    if (
        response.data?.success !== true ||
        !response.data.data
    ) {
        throw new Error("Invalid property API response");
    }

    return response.data.data;
}