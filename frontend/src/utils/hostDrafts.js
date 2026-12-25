const STORAGE_KEY = "stay-hub-host-drafts";

export function getHostDrafts() {
    try {
        const value = JSON.parse(
            window.localStorage.getItem(STORAGE_KEY) || "[]"
        );
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

export function saveHostDraft(draft) {
    const drafts = getHostDrafts();
    const nextDraft = {
        ...draft,
        id: draft.id || `draft-${Date.now()}`,
        updatedAt: new Date().toISOString(),
        status: "unpublished"
    };
    const existingIndex = drafts.findIndex(
        (item) => item.id === nextDraft.id
    );
    const next = existingIndex >= 0
        ? drafts.map((item, index) =>
            index === existingIndex ? nextDraft : item
        )
        : [nextDraft, ...drafts];

    window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next)
    );
    return nextDraft;
}

export function deleteHostDraft(draftId) {
    const next = getHostDrafts().filter(
        (draft) => draft.id !== draftId
    );
    window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next)
    );
}
