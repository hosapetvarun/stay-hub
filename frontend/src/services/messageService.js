import api from "./api";

async function getCsrfToken() {
    const response = await api.get("/session/csrf");
    const token = response.data?.data?.csrfToken;
    if (!token) {
        throw new Error("Unable to retrieve CSRF token");
    }
    return token;
}

export async function fetchConversations() {
    const response = await api.get("/messages/conversations");
    return response.data.data.conversations;
}

export async function fetchConversation(conversationId) {
    const response = await api.get(
        `/messages/conversations/${encodeURIComponent(conversationId)}`
    );
    return response.data.data;
}

export async function sendConversationMessage(
    conversationId,
    body
) {
    const token = await getCsrfToken();
    const response = await api.post(
        `/messages/conversations/${encodeURIComponent(conversationId)}/messages`,
        { body },
        { headers: { "X-CSRF-Token": token } }
    );
    return response.data.data.message;
}
