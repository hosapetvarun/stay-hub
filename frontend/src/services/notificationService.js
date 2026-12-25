import api from "./api";

export async function fetchNotifications() {
    const response = await api.get("/notifications");
    return response.data.data;
}

async function getCsrfToken() {
    const response = await api.get("/session/csrf");
    return response.data?.data?.csrfToken;
}

export async function markAllNotificationsRead() {
    const token = await getCsrfToken();
    await api.patch(
        "/notifications/read-all",
        {},
        { headers: { "X-CSRF-Token": token } }
    );
}
