import {
    getUserWishlistPropertyIds,
    propertyExists,
    addWishlistProperty,
    removeWishlistProperty,
    mergeWishlistProperties
} from "../models/wishlistModel.js";

function parsePropertyId(value) {
    const text = String(value ?? "");

    if (!/^[1-9]\d*$/.test(text)) {
        return null;
    }

    const id = Number(text);
    return Number.isSafeInteger(id) ? id : null;
}

export async function getWishlist(req, res, next) {
    try {
        const propertyIds =
            await getUserWishlistPropertyIds(req.user.id);

        return res.status(200).json({
            success: true,
            data: { propertyIds }
        });
    } catch (error) {
        next(error);
    }
}

export async function saveWishlistProperty(req, res, next) {
    try {
        const propertyId = parsePropertyId(
            req.body?.propertyId
        );

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "A valid property ID is required"
            });
        }

        if (!await propertyExists(propertyId)) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        await addWishlistProperty(req.user.id, propertyId);
        const propertyIds =
            await getUserWishlistPropertyIds(req.user.id);

        return res.status(200).json({
            success: true,
            data: { propertyIds }
        });
    } catch (error) {
        next(error);
    }
}

export async function deleteWishlistProperty(req, res, next) {
    try {
        const propertyId = parsePropertyId(req.params.propertyId);

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "A valid property ID is required"
            });
        }

        await removeWishlistProperty(req.user.id, propertyId);
        const propertyIds =
            await getUserWishlistPropertyIds(req.user.id);

        return res.status(200).json({
            success: true,
            data: { propertyIds }
        });
    } catch (error) {
        next(error);
    }
}

export async function mergeWishlist(req, res, next) {
    try {
        if (
            !Array.isArray(req.body?.propertyIds) ||
            req.body.propertyIds.length > 200
        ) {
            return res.status(400).json({
                success: false,
                message: "Property IDs must be provided as an array"
            });
        }

        const propertyIds = [
            ...new Set(
                req.body.propertyIds
                    .map(parsePropertyId)
                    .filter(Boolean)
            )
        ];

        const merged =
            await mergeWishlistProperties(
                req.user.id,
                propertyIds
            );

        return res.status(200).json({
            success: true,
            data: { propertyIds: merged }
        });
    } catch (error) {
        next(error);
    }
}
