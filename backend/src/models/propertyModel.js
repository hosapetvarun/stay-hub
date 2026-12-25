import pool from "../config/database.js";

async function attachDetails(properties) {
    if (properties.length === 0) {
        return properties;
    }

    const ids = properties.map(property => property.id);

    const placeholders = ids.map(() => "?").join(",");

    const [images] = await pool.query(
        `
    SELECT
      property_id,
      image_url,
      is_cover,
      display_order
    FROM property_images
    WHERE property_id IN (${placeholders})
    ORDER BY
      property_id,
      is_cover DESC,
      display_order ASC,
      id ASC
    `,
        ids
    );

    const [amenities] = await pool.query(
        `
    SELECT
      pa.property_id,
      a.id,
      a.name,
      a.icon_name
    FROM property_amenities pa
    JOIN amenities a
      ON a.id = pa.amenity_id
    WHERE pa.property_id IN (${placeholders})
    ORDER BY a.name
    `,
        ids
    );

    const [reviews] = await pool.query(
        `
        SELECT
            property_id,
            COUNT(*) AS review_count,
            AVG(rating) AS average_rating
        FROM reviews
        WHERE property_id IN (${placeholders})
        GROUP BY property_id
        `,
        ids
    );

    return properties.map(property => ({
        ...property,

        rating:
            reviews.find(
                review =>
                    review.property_id === property.id
            )?.average_rating
                ? Number(
                    reviews.find(
                        review =>
                            review.property_id === property.id
                    ).average_rating
                )
                : null,

        reviews:
            Number(
                reviews.find(
                    review =>
                        review.property_id === property.id
                )?.review_count || 0
            ),

        images: images.filter(
            image => image.property_id === property.id
        ),

        amenities: amenities
            .filter(
                amenity => amenity.property_id === property.id
            )
            .map(({ property_id, ...amenity }) => amenity)
    }));
}

export async function getAllProperties() {
    const [rows] = await pool.execute(
        `
    SELECT
      id,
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
      featured,
      created_at
    FROM properties
    WHERE status = 'published'
    ORDER BY created_at DESC, id DESC
    LIMIT 50
    `
    );

    return attachDetails(rows);
}

export async function getPropertyById(id) {
    const [rows] = await pool.execute(
        `
    SELECT
      id,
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
      house_rules,
      check_in_time,
      check_out_time,
      featured
    FROM properties
    WHERE id = ?
      AND status = 'published'
    LIMIT 1
    `,
        [id]
    );

    if (rows.length === 0) {
        return null;
    }

    const properties = await attachDetails(rows);

    return properties[0];
}