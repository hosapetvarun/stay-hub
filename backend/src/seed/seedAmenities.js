import "dotenv/config";
import pool from "../config/database.js";

const amenities = [
    "Wi-Fi",
    "Air Conditioning",
    "Free Parking",
    "Kitchen",
    "Swimming Pool",
    "Mountain View",
    "Balcony",
    "Television",
    "Hot Water",
    "Workspace",
    "Gym",
    "Spa",
    "Cafe",
    "Pet Friendly",
    "BBQ Grill",
    "Gardens",
    "Beach Access",
    "Lake View",
    "24-Hour Front Desk",
    "Concierge",
    "Fishing",
    "Tea Tasting",
    "Adventure Activities",
    "Bonfire Area",
    "Cooking Classes",
    "Smart Home",
    "Cultural Experiences",
    "Garden",
    "Private Terrace",
    "Rooftop",
    "Local Art",
    "Outdoor Shower",
    "Fireplace"
];

const propertyAmenities = {
    // Original 4
    "Luxury Skyline Apartment": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Balcony",
        "Television",
        "Workspace"
    ],

    "Beachside Paradise Villa": [
        "Wi-Fi",
        "Air Conditioning",
        "Free Parking",
        "Kitchen",
        "Swimming Pool",
        "Balcony"
    ],

    "Himalayan Mountain Retreat": [
        "Wi-Fi",
        "Mountain View",
        "Kitchen",
        "Hot Water",
        "Free Parking"
    ],

    "Heritage City Apartment": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Television",
        "Hot Water"
    ],

    // New 21 properties
    "IT Hub Apartment": [
        "Wi-Fi",
        "Air Conditioning",
        "Workspace",
        "Gym",
        "24-Hour Front Desk"
    ],

    "Silk Road Homestay": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Pet Friendly",
        "Gardens"
    ],

    "Riverside Villa": [
        "Wi-Fi",
        "Air Conditioning",
        "Swimming Pool",
        "Balcony",
        "Lake View"
    ],

    "Cultural Heritage Home": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Gardens",
        "Concierge"
    ],

    "Coffee Estate Resort": [
        "Wi-Fi",
        "Air Conditioning",
        "Swimming Pool",
        "Gym",
        "Cafe"
    ],

    "Mountain View Cottage": [
        "Wi-Fi",
        "Air Conditioning",
        "Fireplace",
        "Mountain View",
        "Balcony"
    ],

    "Beach Cottage": [
        "Wi-Fi",
        "Air Conditioning",
        "Beach Access",
        "Balcony",
        "Outdoor Shower"
    ],

    "Luxury Resort": [
        "Wi-Fi",
        "Air Conditioning",
        "Spa",
        "Swimming Pool",
        "Gym",
        "Concierge",
        "Cafe"
    ],

    "Lakeview Cottage": [
        "Wi-Fi",
        "Air Conditioning",
        "Fishing",
        "Lake View",
        "Balcony"
    ],

    "Tea Estate Homestay": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Gardens",
        "Tea Tasting"
    ],

    "Snow Cabin": [
        "Wi-Fi",
        "Air Conditioning",
        "Fireplace",
        "Mountain View",
        "Balcony"
    ],

    "Valley View Resort": [
        "Wi-Fi",
        "Air Conditioning",
        "Spa",
        "Swimming Pool",
        "Adventure Activities",
        "Bonfire Area"
    ],

    "Spice Plantation Resort": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Gardens",
        "Cooking Classes",
        "Spa"
    ],

    "Mountain Cottage": [
        "Wi-Fi",
        "Air Conditioning",
        "Fireplace",
        "Mountain View",
        "Balcony"
    ],

    "Cyber Hub Apartment": [
        "Wi-Fi",
        "Air Conditioning",
        "Smart Home",
        "Gym",
        "24-Hour Front Desk"
    ],

    "Heritage Haveli": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Gardens",
        "Concierge",
        "Cultural Experiences"
    ],

    "Coffee County Villa": [
        "Wi-Fi",
        "Air Conditioning",
        "Swimming Pool",
        "Garden",
        "Private Terrace"
    ],

    "Sunset Homestay": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Rooftop",
        "Local Art"
    ],

    "Coorg Ridge Cottage": [
        "Wi-Fi",
        "Air Conditioning",
        "Fireplace",
        "Mountain View",
        "Gardens"
    ],

    "River Ganges View Homestay": [
        "Wi-Fi",
        "Air Conditioning",
        "Kitchen",
        "Hot Water",
        "Gardens"
    ],

    "Winter Lake Retreat": [
        "Wi-Fi",
        "Air Conditioning",
        "Fireplace",
        "Mountain View",
        "Balcony"
    ]
};

async function seedAmenities() {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Insert amenities without duplicating existing names.
        for (const name of amenities) {
            await connection.execute(
                `INSERT INTO amenities (name)
         VALUES (?)
         ON DUPLICATE KEY UPDATE name = name`,
                [name]
            );
        }

        const [amenityRows] = await connection.execute(
            "SELECT id, name FROM amenities"
        );

        const amenityMap = new Map(
            amenityRows.map(row => [row.name, row.id])
        );

        // Only update the four known demo listings.
        const [propertyRows] = await connection.execute(
            `SELECT p.id, p.title
       FROM properties p
       JOIN users u ON u.id = p.host_id
       WHERE p.is_demo = 1
         AND u.email = 'demo-host@stayhub.invalid'`
        );

        let linked = 0;

        for (const property of propertyRows) {
            const selected =
                propertyAmenities[property.title];

            if (!selected) continue;

            for (const amenityName of selected) {
                const amenityId = amenityMap.get(amenityName);

                if (!amenityId) {
                    throw new Error(
                        `Amenity not found: ${amenityName}`
                    );
                }

                const [result] = await connection.execute(
                    `INSERT IGNORE INTO property_amenities
             (property_id, amenity_id)
           VALUES (?, ?)`,
                    [property.id, amenityId]
                );

                linked += result.affectedRows;
            }
        }

        await connection.commit();

        console.log("=================================");
        console.log(" STAY HUB AMENITIES");
        console.log("=================================");
        console.log(`Amenities available: ${amenityMap.size}`);
        console.log(`New property links: ${linked}`);
        console.log("Amenities seed successful!");

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

try {
    await seedAmenities();
} catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}