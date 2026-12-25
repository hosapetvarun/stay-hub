import api from "./api";

async function getCsrfToken() {
    const response = await api.get("/session/csrf");
    const token = response.data?.data?.csrfToken;

    if (!token) {
        throw new Error("Unable to retrieve CSRF token");
    }

    return token;
}

async function csrfRequest(method, path, body) {
    const token = await getCsrfToken();
    return api[method](
        path,
        body,
        { headers: { "X-CSRF-Token": token } }
    );
}

export async function activateHostAccount() {
    const response = await csrfRequest(
        "post",
        "/host/activate",
        {}
    );
    return response.data.data.user;
}

export async function fetchHostProperties() {
    const response = await api.get("/host/properties");
    return response.data.data.properties;
}

export async function createHostProperty(property) {
    const response = await csrfRequest(
        "post",
        "/host/properties",
        property
    );
    return response.data.data.property;
}

export async function updateHostProperty(propertyId, property) {
    const token = await getCsrfToken();
    const response = await api.put(
        `/host/properties/${encodeURIComponent(propertyId)}`,
        property,
        { headers: { "X-CSRF-Token": token } }
    );
    return response.data.data.property;
}

export async function publishHostProperty(propertyId) {
    const response = await csrfRequest(
        "patch",
        `/host/properties/${encodeURIComponent(propertyId)}/publish`,
        {}
    );
    return response.data;
}

export async function unpublishHostProperty(propertyId) {
    const response = await csrfRequest(
        "patch",
        `/host/properties/${encodeURIComponent(propertyId)}/unpublish`,
        {}
    );
    return response.data;
}

export async function fetchHostBookings(filters = {}) {
    const params = {};
    if (filters.propertyId) params.propertyId = filters.propertyId;
    if (filters.status) params.status = filters.status;
    const response = await api.get("/host/bookings", { params });
    return response.data.data.bookings;
}

export async function updateHostBookingStatus(bookingId, status) {
    const response = await csrfRequest(
        "patch",
        `/host/bookings/${encodeURIComponent(bookingId)}/status`,
        { status }
    );
    return response.data.data.booking;
}

export async function fetchHostEarnings() {
    const response = await api.get("/host/earnings");
    return response.data.data.earnings;
}
