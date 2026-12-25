import {
    getUserNotifications,
    markNotificationRead,
    markAllNotificationsRead
} from "../models/notificationModel.js";

export async function listNotifications(req, res, next) {
    try {
        const notifications =
            await getUserNotifications(req.user.id);
        const unreadCount = notifications.filter(
            (item) => item.read_at === null
        ).length;

        return res.status(200).json({
            success: true,
            data: {
                notifications,
                unreadCount
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function readNotification(req, res, next) {
    try {
        const notificationId =
            Number(req.params.notificationId);

        if (
            !Number.isSafeInteger(notificationId) ||
            notificationId < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid notification ID is required"
            });
        }

        await markNotificationRead(
            req.user.id,
            notificationId
        );

        return res.status(200).json({
            success: true
        });
    } catch (error) {
        next(error);
    }
}

export async function readAllNotifications(req, res, next) {
    try {
        await markAllNotificationsRead(req.user.id);
        return res.status(200).json({
            success: true
        });
    } catch (error) {
        next(error);
    }
}
