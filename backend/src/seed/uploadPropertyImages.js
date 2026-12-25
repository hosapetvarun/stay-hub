import "dotenv/config";

import fs from "node:fs";
import path from "node:path";

import cloudinary from "../config/cloudinary.js";
import pool from "../config/database.js";

async function main() {
    const imageDir = path.resolve("demo-images");

    const properties = [
        { id: 1, file: "1.jpg" },
        { id: 2, file: "2.jpg" },
        { id: 3, file: "3.jpg" },
        { id: 4, file: "4.jpg" }
    ];

    for (const property of properties) {
        const imagePath = path.join(
            imageDir,
            property.file
        );

        if (!fs.existsSync(imagePath)) {
            console.log(`Missing image: ${imagePath}`);
            continue;
        }

        // Only use existing demonstration properties.
        const [rows] = await pool.execute(
            `SELECT p.id
       FROM properties p
       JOIN users u ON u.id = p.host_id
       WHERE p.id = ?
         AND p.is_demo = 1
         AND u.email = ?
       LIMIT 1`,
            [property.id, "demo-host@stayhub.invalid"]
        );

        if (rows.length === 0) {
            console.log(
                `Skipping property ${property.id}: not an expected demo listing`
            );
            continue;
        }

        // Avoid uploading another image if one already exists.
        const [existing] = await pool.execute(
            `SELECT id
       FROM property_images
       WHERE property_id = ?
       LIMIT 1`,
            [property.id]
        );

        if (existing.length > 0) {
            console.log(
                `Property ${property.id} already has an image. Skipping.`
            );
            continue;
        }

        console.log(
            `Uploading image for property ${property.id}...`
        );

        const result = await cloudinary.uploader.upload(
            imagePath,
            {
                folder: "stay-hub/properties",
                resource_type: "image"
            }
        );

        try {
            await pool.execute(
                `INSERT INTO property_images
          (
            property_id,
            image_url,
            cloudinary_public_id,
            is_cover,
            display_order
          )
         VALUES (?, ?, ?, ?, ?)`,
                [
                    property.id,
                    result.secure_url,
                    result.public_id,
                    1,
                    0
                ]
            );
        } catch (error) {
            // Remove the new Cloudinary upload if MySQL fails.
            await cloudinary.uploader.destroy(result.public_id)
                .catch(cleanupError => {
                    console.error(
                        "Cloudinary cleanup failed:",
                        cleanupError.message
                    );
                });

            throw error;
        }

        console.log(
            `Property ${property.id}: image saved successfully!`
        );
    }

    console.log("Property image upload process completed.");
}

try {
    await main();
} catch (error) {
    console.error("Upload failed:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}