import {
    getAllProperties,
    getPropertyById
} from "../models/propertyModel.js";

export async function listProperties(req, res, next) {
    try {
        const properties = await getAllProperties(req.query);

        res.status(200).json({
            success: true,
            count: properties.length,
            data: properties
        });

    } catch (error) {
        next(error);
    }
}

export async function getProperty(req, res, next) {
    try {
        const { id } = req.params;

        if (
            !/^[1-9]\d*$/.test(id) ||
            BigInt(id) > 18446744073709551615n
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await getPropertyById(id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        res.status(200).json({
            success: true,
            data: property
        });

    } catch (error) {
        next(error);
    }
}