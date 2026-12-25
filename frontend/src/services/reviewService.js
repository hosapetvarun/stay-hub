import api from "./api";

export async function fetchPropertyReviews(propertyId) {
    const response = await api.get(
        `/reviews/property/${encodeURIComponent(propertyId)}`
    );

    if (response.data?.success !== true) {
        throw new Error("Unable to retrieve reviews");
    }

    return response.data.data;
}

async function getCsrfToken() {
    const response = await api.get("/session/csrf");
    const token = response.data?.data?.csrfToken;

    if (!token) {
        throw new Error("Unable to retrieve CSRF token");
    }

    return token;
}

export async function submitPropertyReview(review) {
    const csrfToken = await getCsrfToken();
    const response = await api.post(
        "/reviews",
        review,
        { headers: { "X-CSRF-Token": csrfToken } }
    );

    if (response.data?.success !== true) {
        throw new Error("Unable to submit review");
    }

    return response.data.data;
}
