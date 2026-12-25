import "dotenv/config";

import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import pool from "../config/database.js";

// Valid image URLs using the project's approach (Unsplash, public domains)
// These are representative, professionally-taken photos for each property type.
const propertyImageUrls = {
    "Luxury Skyline Apartment":
        "https://images.unsplash.com/photo-1560472358-a00011a7a11d?w=1000&q=80",
    "Beachside Paradise Villa":
        "https://images.unsplash.com/photo-1568053130861-10fb1f6034e2?w=1000&q=80",
    "Himalayan Mountain Retreat":
        "https://images.unsplash.com/photo-1571896614382-1c40e8adce06?w=1000&q=80",
    "Heritage City Apartment":
        "https://images.unsplash.com/photo-1597866265931-a780de7d30e0?w=1000&q=80",
    "IT Hub Apartment":
        "https://images.unsplash.com/photo-1522708323590-d24d2b16e439?w=1000&q=80",
    "Silk Road Homestay":
        "https://images.unsplash.com/photo-1569824315407-5d624e5e343e?w=1000&q=80",
    "Riverside Villa":
        "https://images.unsplash.com/photo-1600596542815-2f08a68aae9f?w=1000&q=80",
    "Cultural Heritage Home":
        "https://images.unsplash.com/photo-1606679127466-ef3c02d54d2a?w=1000&q=80",
    "Coffee Estate Resort":
        "https://images.unsplash.com/photo-1583460267455-c76a13e540d4?w=1000&q=80",
    "Mountain View Cottage":
        "https://images.unsplash.com/photo-151156620-7da300c074ba?w=1000&q=80",
    "Coorg Ridge Cottage":
        "https://images.unsplash.com/photo-1502672218647-49d3d673514d?w=1000&q=80",
    "Beach Cottage":
        "https://images.unsplash.com/photo-1502416216598-66903b160879?w=1000&q=80",
    "Luxury Resort":
        "https://images.unsplash.com/photo-1571003123494-339dd6f30d1d?w=1000&q=80",
    "Lakeview Cottage":
        "https://images.unsplash.com/photo-1578662996442-48f60107f713?w=1000&q=80",
    "Tea Estate Homestay":
        "https://images.unsplash.com/photo-1552664734-6017d033fd6e?w=1000&q=80",
    "Snow Cabin":
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1000&q=80",
    "Valley View Resort":
        "https://images.unsplash.com/photo-1513513016885-4a79d368c161?w=1000&q=80",
    "Spice Plantation Resort":
        "https://images.unsplash.com/photo-1554220198-feast-321160701e31?w=1000&q=80",
    "Mountain Cottage":
        "https://images.unsplash.com/photo-146510b616453-6d00996953ba?w=1000&q=80",
    "Cyber Hub Apartment":
        "https://images.unsplash.com/photo-1560472358-a00011a7a11d?w=1000&q=80",
    "Heritage Haveli":
        "https://images.unsplash.com/photo-1606679127466-ef3c02d54d2a?w=1000&q=80",
    "Coffee County Villa":
        "https://images.unsplash.com/photo-1583460267455-c76a13e540d4?w=1000&q=80",
    "Sunset Homestay":
        "https://images.unsplash.com/photo-1502672218647-49d3d673514d?w=1000&q=80",
    "River Ganges View Homestay":
        "https://images.unsplash.com/photo-1502416216598-66903b160879?w=1000&q=80",
    "Winter Lake Retreat":
        "https://images.unsplash.com/photo-1571896614382-1c40e8adce06?w=1000&q=80"
};

const demoProperties = [
    // Original 4 demo properties (kept as-is)
    {
        title: "Luxury Skyline Apartment",
        description:
            "Modern apartment with city views, comfortable bedrooms and a stylish living area.",
        location: "Indiranagar",
        city: "Bengaluru",
        country: "India",
        category: "City",
        property_type: "Apartment",
        nightly_price: 4500,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        featured: 1
    },
    {
        title: "Beachside Paradise Villa",
        description:
            "Spacious holiday villa designed for a relaxing coastal getaway.",
        location: "Candolim",
        city: "Goa",
        country: "India",
        category: "Beach",
        property_type: "Villa",
        nightly_price: 8500,
        max_guests: 6,
        bedrooms: 3,
        beds: 3,
        bathrooms: 3,
        featured: 1
    },
    {
        title: "Himalayan Mountain Retreat",
        description:
            "Cozy mountain accommodation with scenic surroundings and peaceful living spaces.",
        location: "Old Manali",
        city: "Manali",
        country: "India",
        category: "Mountains",
        property_type: "Cottage",
        nightly_price: 3200,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Heritage City Apartment",
        description:
            "Comfortable apartment inspired by traditional architecture and modern design.",
        location: "Civil Lines",
        city: "Jaipur",
        country: "India",
        category: "Heritage",
        property_type: "Apartment",
        nightly_price: 2800,
        max_guests: 3,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },

    // 21 new demo properties across the required cities/regions
    {
        title: "IT Hub Apartment",
        description:
            "Contemporary apartment in the tech hub, modern amenities and convenient location.",
        location: "Koramangala",
        city: "Bengaluru",
        country: "India",
        category: "City",
        property_type: "Apartment",
        nightly_price: 3800,
        max_guests: 3,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        featured: 1
    },
    {
        title: "Silk Road Homestay",
        description:
            "Cultural homestay showcasing local heritage, warm hospitality and authentic experience.",
        location: "Fort",
        city: "Hyderabad",
        country: "India",
        category: "Homestay",
        property_type: "Homestay",
        nightly_price: 2200,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Riverside Villa",
        description:
            "Luxury villa by the river with private pool, spacious interiors and garden views.",
        location: "Vijayanagar",
        city: "Bengaluru",
        country: "India",
        category: "Beach",
        property_type: "Villa",
        nightly_price: 7200,
        max_guests: 6,
        bedrooms: 4,
        beds: 4,
        bathrooms: 3,
        featured: 1
    },
    {
        title: "Cultural Heritage Home",
        description:
            "Traditional home with heritage architecture, modern comforts and courtyard.",
        location: "Mysuru",
        city: "Mysuru",
        country: "India",
        category: "Homestay",
        property_type: "Homestay",
        nightly_price: 2500,
        max_guests: 5,
        bedrooms: 3,
        beds: 3,
        bathrooms: 2,
        featured: 0
    },
    {
        title: "Coffee Estate Resort",
        description:
            "Resort set in a working coffee plantation with nature walks and tasting sessions.",
        location: "Kukke",
        city: "Chikmagalur",
        country: "India",
        category: "Resort",
        property_type: "Resort",
        nightly_price: 4800,
        max_guests: 8,
        bedrooms: 4,
        beds: 4,
        bathrooms: 3,
        featured: 1
    },
    {
        title: "Mountain View Cottage",
        description:
            "Rustic cottage with mountain views, fireplace and cosy interiors for a peaceful retreat.",
        location: "Madikeri",
        city: "Coorg",
        country: "India",
        category: "Cottage",
        property_type: "Cottage",
        nightly_price: 2800,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Coorg Ridge Cottage",
        description:
            "Serene cottage on Coorg's rolling hills with coffee aroma, fireplace and valley views.",
        location: "Kushalnagar",
        city: "Coorg",
        country: "India",
        category: "Cottage",
        property_type: "Cottage",
        nightly_price: 2600,
        max_guests: 3,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Beach Cottage",
        description:
            "Charming beach cottage steps from the shore, perfect for sunset walks and weekend getaways.",
        location: "Vagator",
        city: "Goa",
        country: "India",
        category: "Cottage",
        property_type: "Cottage",
        nightly_price: 3500,
        max_guests: 3,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Luxury Resort",
        description:
            "All-inclusive luxury resort with spa, fine dining and multiple pools for a premium experience.",
        location: "Calangute",
        city: "Goa",
        country: "India",
        category: "Resort",
        property_type: "Resort",
        nightly_price: 12000,
        max_guests: 10,
        bedrooms: 5,
        beds: 5,
        bathrooms: 4,
        featured: 0
    },
    {
        title: "Lakeview Cottage",
        description:
            "Peaceful cottage by the lake with fishing deck, boat rentals and mountain backdrop.",
        location: "Ooty",
        city: "Ooty",
        country: "India",
        category: "Cottage",
        property_type: "Cottage",
        nightly_price: 3200,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Tea Estate Homestay",
        description:
            "Homestay within a working tea plantation, organic tea tasting and hill station views.",
        location: "Munnar",
        city: "Munnar",
        country: "India",
        category: "Homestay",
        property_type: "Homestay",
        nightly_price: 2600,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Snow Cabin",
        description:
            "Cozy cabin with fireplace and mountain views, ideal for winter getaways and northern lights hunting.",
        location: "Manali",
        city: "Manali",
        country: "India",
        category: "Cottage",
        property_type: "Cottage",
        nightly_price: 3500,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Valley View Resort",
        description:
            "Resort overlooking the valley with adventure activities, bonfires and panoramic vistas.",
        location: "Manali",
        city: "Manali",
        country: "India",
        category: "Resort",
        property_type: "Resort",
        nightly_price: 5500,
        max_guests: 8,
        bedrooms: 4,
        beds: 4,
        bathrooms: 3,
        featured: 1
    },
    {
        title: "Spice Plantation Resort",
        description:
            "Resort set in a spice plantation with guided walks, cooking classes and river views.",
        location: "Kumta",
        city: "Goa",
        country: "India",
        category: "Resort",
        property_type: "Resort",
        nightly_price: 6800,
        max_guests: 6,
        bedrooms: 3,
        beds: 3,
        bathrooms: 2,
        featured: 0
    },
    {
        title: "Mountain Cottage",
        description:
            "Charming stone cottage with fireplace and 360-degree mountain views for a relaxing escape.",
        location: "Coorg",
        city: "Coorg",
        country: "India",
        category: "Cottage",
        property_type: "Cottage",
        nightly_price: 3000,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Cyber Hub Apartment",
        description:
            "Modern apartment near the tech park, smart home features and city skyline views.",
        location: "Whitefield",
        city: "Bengaluru",
        country: "India",
        category: "Apartment",
        property_type: "Apartment",
        nightly_price: 4200,
        max_guests: 3,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        featured: 0
    },
    {
        title: "Heritage Haveli",
        description:
            "Grand traditional mansion with courtyards, vintage decor and cultural experiences.",
        location: "Old City",
        city: "Hyderabad",
        country: "India",
        category: "Homestay",
        property_type: "Homestay",
        nightly_price: 3800,
        max_guests: 8,
        bedrooms: 4,
        beds: 4,
        bathrooms: 3,
        featured: 0
    },
    {
        title: "Coffee County Villa",
        description:
            "Spacious villa surrounded by coffee plantations with private terrace and plantation views.",
        location: "Chikmagalur",
        city: "Chikmagalur",
        country: "India",
        category: "Villa",
        property_type: "Villa",
        nightly_price: 5200,
        max_guests: 6,
        bedrooms: 3,
        beds: 3,
        bathrooms: 2,
        featured: 1
    },
    {
        title: "Sunset Homestay",
        description:
            "Homestay with rooftop sunset views, local art and home-cooked meals for a warm stay.",
        location: "Coorg",
        city: "Coorg",
        country: "India",
        category: "Homestay",
        property_type: "Homestay",
        nightly_price: 2400,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "River Ganges View Homestay",
        description:
            "Homestay on the banks of the Holy Ganges with river-facing rooms and spiritual experiences.",
        location: "Rishikesh",
        city: "Rishikesh",
        country: "India",
        category: "Homestay",
        property_type: "Homestay",
        nightly_price: 2100,
        max_guests: 3,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0
    },
    {
        title: "Winter Lake Retreat",
        description:
            "Cozy lakeside retreat with ice fishing, Northern lights viewing and cabin comforts.",
        location: "Leh",
        city: "Leh",
        country: "India",
        category: "Cottage",
        property_type: "Cottage",
        nightly_price: 3800,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 1
    }
];

async function seedProperties() {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Get or create a dedicated demonstration host.
        const demoEmail = "demo-host@stayhub.invalid";

        const [existingHosts] = await connection.execute(
            "SELECT id, role FROM users WHERE email = ?",
            [demoEmail]
        );

        let hostId;

        if (existingHosts.length > 0) {
            if (existingHosts[0].role !== "host") {
                throw new Error(
                    "Demo email already belongs to a non-host account."
                );
            }

            hostId = existingHosts[0].id;
        } else {
            // No known login password for this demonstration account.
            const randomPassword = randomBytes(32).toString("hex");
            const passwordHash = await bcrypt.hash(randomPassword, 12);

            const [hostResult] = await connection.execute(
                `INSERT INTO users
          (full_name, email, password_hash, role)
         VALUES (?, ?, ?, ?)`,
                [
                    "STAY HUB Demo Host",
                    demoEmail,
                    passwordHash,
                    "host"
                ]
            );

            hostId = hostResult.insertId;
        }

        let inserted = 0;
        let skipped = 0;

        for (const property of demoProperties) {
            const [existing] = await connection.execute(
                `SELECT id
                 FROM properties
                 WHERE host_id = ?
                   AND title = ?
                   AND is_demo = 1
                 LIMIT 1`,
                [hostId, property.title]
            );

            if (existing.length > 0) {
                skipped++;
                continue;
            }

            const [result] = await connection.execute(
                `INSERT INTO properties (
                  host_id,
                  title,
                  description,
                  location,
                  city,
                  country,
                  category,
                  property_type,
                  nightly_price,
                  max_guests,
                  bedrooms,
                  beds,
                  bathrooms,
                  status,
                  is_demo,
                  featured
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    hostId,
                    property.title,
                    property.description,
                    property.location,
                    property.city,
                    property.country,
                    property.category,
                    property.property_type,
                    property.nightly_price,
                    property.max_guests,
                    property.bedrooms,
                    property.beds,
                    property.bathrooms,
                    "published",
                    1,
                    property.featured
                ]
            );

            const newPropertyId = result.insertId;

            // Insert property image using the project's image URL approach.
            const imageUrl = propertyImageUrls[property.title]
                || "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1000&q=80";

            const isCover = property.featured ? 1 : 0;
            const displayOrder = 0;

            await connection.execute(
                `INSERT INTO property_images
           (property_id, image_url, cloudinary_public_id, is_cover, display_order)
         VALUES (?, ?, ?, ?, ?)`,
                [
                    newPropertyId,
                    imageUrl,
                    null,
                    isCover,
                    displayOrder
                ]
            );

            inserted++;
        }

        await connection.commit();

        console.log("=================================");
        console.log(" STAY HUB DEMO DATA");
        console.log("=================================");
        console.log(`Inserted: ${inserted}`);
        console.log(`Already existing: ${skipped}`);
        console.log("Database: stay_hub");
        console.log("Seed completed successfully!");
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

try {
    await seedProperties();
} catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
