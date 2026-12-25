import {
    getPropertyReviews,
    getPropertyReviewSummary,
    findEligibleBooking,
    findReviewByBooking,
    insertReview
} from "../models/reviewModel.js";

function parsePositiveId(value) {
    const text = String(value ?? "");
    if (!/^[1-9]\d*$/.test(text)) {
        return null;
    }
    const id = Number(text);
    return Number.isSafeInteger(id) ? id : null;
}

export async function listPropertyReviews(req, res, next) {
    try {
        const propertyId =
            parsePositiveId(req.params.propertyId);

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "A valid property ID is required"
            });
        }

        const limit = Math.min(
            100,
            Math.max(1, Number(req.query.limit) || 20)
        );
        const offset = Math.max(
            0,
            Number(req.query.offset) || 0
        );

        const [reviews, summary] = await Promise.all([
            getPropertyReviews(propertyId, limit, offset),
            getPropertyReviewSummary(propertyId)
        ]);

        return res.status(200).json({
            success: true,
            data: {
                reviews,
                summary
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function createReview(req, res, next) {
    try {
        const propertyId =
            parsePositiveId(req.body?.propertyId);
        const bookingId =
            parsePositiveId(req.body?.bookingId);
        const rating = Number(req.body?.rating);
        const comment =
            typeof req.body?.comment === "string"
                ? req.body.comment.trim()
                : "";

        if (!propertyId || !bookingId) {
            return res.status(400).json({
                success: false,
                message: "Property and booking IDs are required"
            });
        }

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5"
            });
        }

        if (comment.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Review comment is too long"
            });
        }

        const eligible = await findEligibleBooking(
            req.user.id,
            propertyId,
            bookingId
        );

        if (!eligible) {
            return res.status(403).json({
                success: false,
                message:
                    "Only guests with a completed confirmed booking can review this property"
            });
        }

        if (await findReviewByBooking(bookingId)) {
            return res.status(409).json({
                success: false,
                message: "A review already exists for this booking"
            });
        }

        const reviewId = await insertReview(
            propertyId,
            req.user.id,
            bookingId,
            rating,
            comment
        );

        const summary =
            await getPropertyReviewSummary(propertyId);

        return res.status(201).json({
            success: true,
            message: "Review submitted",
            data: {
                review: {
                    id: reviewId,
                    property_id: propertyId,
                    booking_id: bookingId,
                    rating,
                    comment
                },
                summary
            }
        });
    } catch (error) {
        next(error);
    }
}
