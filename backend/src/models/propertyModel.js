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
                    String(review.property_id) === String(property.id)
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
                        String(review.property_id) === String(property.id)
                )?.review_count || 0
            ),

        images: images.filter(
            image => String(image.property_id) === String(property.id)
        ),

        amenities: amenities
            .filter(
                amenity => String(amenity.property_id) === String(property.id)
            )
            .map(({ property_id, ...amenity }) => amenity)
    }));
}

export async function getAllProperties(filters = {}) {
    const conditions = ["p.status = 'published'"];
    const params = [];

    const text = value =>
        typeof value === "string" ? value.trim() : "";

    const destination = text(filters.destination);
    if (destination) {
        conditions.push(`(
            p.title LIKE ?
            OR p.description LIKE ?
            OR p.location LIKE ?
            OR p.city LIKE ?
            OR p.country LIKE ?
        )`);
        const search = `%${destination}%`;
        params.push(search, search, search, search, search);
    }

    const category = text(filters.category);
    if (category && category !== "All stays") {
        conditions.push("p.category = ?");
        params.push(category);
    }

    const guests = Number(filters.guests);
    if (Number.isFinite(guests) && guests >= 1) {
        conditions.push("p.max_guests >= ?");
        params.push(guests);
    }

    const minPrice = Number(filters.minPrice);
    if (Number.isFinite(minPrice) && minPrice >= 0) {
        conditions.push("p.nightly_price >= ?");
        params.push(minPrice);
    }

    const maxPrice = Number(filters.maxPrice);
    if (Number.isFinite(maxPrice) && maxPrice >= 0) {
        conditions.push("p.nightly_price <= ?");
        params.push(maxPrice);
    }

    const bedrooms = Number(filters.bedrooms);
    if (Number.isFinite(bedrooms) && bedrooms >= 0) {
        conditions.push("p.bedrooms >= ?");
        params.push(bedrooms);
    }

    const amenity = text(filters.amenities);
    if (amenity) {
        conditions.push(`EXISTS (
            SELECT 1
            FROM property_amenities pa
            JOIN amenities a ON a.id = pa.amenity_id
            WHERE pa.property_id = p.id
              AND a.name LIKE ?
        )`);
        params.push(`%${amenity}%`);
    }

    const rating = Number(filters.rating);
    if (Number.isFinite(rating) && rating >= 0) {
        conditions.push(`(
            SELECT AVG(r.rating)
            FROM reviews r
            WHERE r.property_id = p.id
        ) >= ?`);
        params.push(rating);
    }

    let orderBy = "p.created_at DESC, p.id DESC";
    switch (text(filters.sort)) {
        case "price-low":
            orderBy = "p.nightly_price ASC, p.id DESC";
            break;
        case "price-high":
            orderBy = "p.nightly_price DESC, p.id DESC";
            break;
        case "rating":
            orderBy =
                "COALESCE((" +
                "SELECT AVG(r.rating) FROM reviews r " +
                "WHERE r.property_id = p.id" +
                "), 0) DESC, p.created_at DESC";
            break;
        case "recommended":
            orderBy =
                "p.featured DESC, COALESCE((" +
                "SELECT AVG(r.rating) FROM reviews r " +
                "WHERE r.property_id = p.id" +
                "), 0) DESC, p.created_at DESC";
            break;
    }

    const [rows] = await pool.execute(
        `
    SELECT
      p.id,
      p.title,
      p.description,
      p.location,
      p.city,
      p.country,
      p.category,
      p.property_type,
      p.nightly_price,
      p.max_guests,
      p.bedrooms,
      p.beds,
      p.bathrooms,
      p.featured,
      p.created_at
    FROM properties p
    WHERE ${conditions.join(" AND ")}
    ORDER BY ${orderBy}
    `,
        params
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