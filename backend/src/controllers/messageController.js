import {
    findConversationMember,
    getUserConversations,
    getPropertyHost,
    createConversation,
    getConversationMessages,
    insertConversationMessage,
    markConversationRead
} from "../models/communicationModel.js";

function parsePositiveId(value) {
    const text = String(value ?? "");
    if (!/^[1-9]\d*$/.test(text)) {
        return null;
    }
    const id = Number(text);
    return Number.isSafeInteger(id) ? id : null;
}

export async function listConversations(req, res, next) {
    try {
        const conversations =
            await getUserConversations(req.user.id);

        return res.status(200).json({
            success: true,
            data: { conversations }
        });
    } catch (error) {
        next(error);
    }
}

export async function openConversation(req, res, next) {
    try {
        const propertyId =
            parsePositiveId(req.body?.propertyId);

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "A valid property ID is required"
            });
        }

        const property =
            await getPropertyHost(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        if (String(property.host_id) === String(req.user.id)) {
            return res.status(400).json({
                success: false,
                message: "Hosts cannot open a guest conversation for their own listing"
            });
        }

        const conversation =
            await createConversation(
                propertyId,
                req.user.id,
                property.host_id
            );

        return res.status(200).json({
            success: true,
            data: { conversation }
        });
    } catch (error) {
        next(error);
    }
}

export async function getConversation(req, res, next) {
    try {
        const conversationId =
            parsePositiveId(req.params.conversationId);

        if (!conversationId) {
            return res.status(400).json({
                success: false,
                message: "A valid conversation ID is required"
            });
        }

        const conversation =
            await findConversationMember(
                conversationId,
                req.user.id
            );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        const messages =
            await getConversationMessages(conversationId);

        await markConversationRead(
            conversationId,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data: {
                conversation,
                messages
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function sendMessage(req, res, next) {
    try {
        const conversationId =
            parsePositiveId(req.params.conversationId);
        const body =
            typeof req.body?.body === "string"
                ? req.body.body.trim()
                : "";

        if (!conversationId) {
            return res.status(400).json({
                success: false,
                message: "A valid conversation ID is required"
            });
        }

        if (!body || body.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Message must be between 1 and 2000 characters"
            });
        }

        const conversation =
            await findConversationMember(
                conversationId,
                req.user.id
            );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        const messageId =
            await insertConversationMessage(
                conversationId,
                req.user.id,
                body
            );

        return res.status(201).json({
            success: true,
            data: {
                message: {
                    id: messageId,
                    conversation_id: conversationId,
                    sender_id: req.user.id,
                    body
                }
            }
        });
    } catch (error) {
        next(error);
    }
}
