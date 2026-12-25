import api from "./api";

// Create a new user account
export async function registerUser(userData) {
    const response = await api.post(
        "/auth/register",
        userData
    );

    if (response.data?.success !== true) {
        throw new Error(
            "Registration failed"
        );
    }

    return response.data.data;
}

// Login using secure sessions
export async function loginUser(credentials) {
    const response = await api.post(
        "/session/login",
        credentials
    );

    if (
        response.data?.success !== true ||
        !response.data?.data?.user
    ) {
        throw new Error(
            "Invalid login response"
        );
    }

    return response.data.data.user;
}

// Restore an existing session
export async function fetchCurrentUser() {
    const response = await api.get(
        "/session/me"
    );

    if (
        response.data?.success !== true ||
        !response.data?.data
    ) {
        throw new Error(
            "Session is invalid"
        );
    }

    return response.data.data;
}

// Logout and revoke the session
export async function logoutUser() {
    const csrfResponse = await api.get("/session/csrf");

    const csrfToken =
        csrfResponse.data?.data?.csrfToken;

    if (!csrfToken) {
        throw new Error("Unable to retrieve CSRF token");
    }

    const response = await api.post(
        "/session/logout",
        {},
        {
            headers: {
                "X-CSRF-Token": csrfToken
            }
        }
    );

    if (response.data?.success !== true) {
        throw new Error("Logout failed");
    }

    return response.data;
}