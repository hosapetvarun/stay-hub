# Investigation: Property Images Not Loading

## Data Flow Investigation

### 1. Frontend: `frontend/src/services/propertyService.js`

```javascript
export function normalizeProperty(property) {
    return {
        ...property,
        location: `${property.location}, ${property.city}, ${property.country}`,
        type: property.property_type,
        price: Number(property.nightly_price),
        guests: Number(property.max_guests),
        image: property.images?.[0]?.image_url || "",  // <-- KEY LINE
        featured: Boolean(property.featured),
        rating: null,
        reviews: 0,
        amenities: property.amenities || []
    };
}

export async function fetchProperties() {
    const response = await api.get("/properties");
    if (response.data?.success !== true || !Array.isArray(response.data.data)) {
        throw new Error("Invalid property API response");
    }
    return response.data.data.map(normalizeProperty);
}
```

**Critical**: `image: property.images?.[0]?.image_url || ""`

The image comes from `property.images[0].image_url`. If this is empty or undefined, the PropertyCard will have `src=""` which is broken.

### 2. Backend: `backend/src/controllers/propertyController.js`

```javascript
export async function listProperties(req, res, next) {
    try {
        const properties = await getAllProperties();
        res.status(200).json({
            success: true,
            count: properties.length,
            data: properties
        });
    } catch (error) {
        next(error);
    }
}
```

### 3. Backend: `backend/src/models/propertyModel.js`

```javascript
export async function getAllProperties() {
    const [rows] = await pool.execute(
        `SELECT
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
        `SELECT
          id,
          title,
          description,
          location,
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
    `, [id]
    );
    if (rows.length === 0) {
        return null;
    }
    const properties = await attachDetails(rows);
    return properties[0];
}
```

### 4. Backend: `backend/src/models/propertyModel.js` - attachDetails

```javascript
async function attachDetails(properties) {
    if (properties.length === 0) return properties;
    
    const ids = properties.map(property => property.id);
    const placeholders = ids.map(() => "?").join(",");
    
    // Get images
    const [images] = await pool.query(
        `SELECT property_id, image_url, is_cover, display_order 
         FROM property_images 
         WHERE property_id IN (${placeholders})
         ORDER BY property_id, is_cover DESC, display_order ASC, id ASC`,
        ids
    );
    
    // Get amenities
    const [amenities] = await pool.query(
        `SELECT pa.property_id, a.id, a.name, a.icon_name
         FROM property_amenities pa
         JOIN amenities a ON a.id = pa.amenity_id
         WHERE pa.property_id IN (${placeholders})
         ORDER BY a.name`,
        ids
    );
    
    return properties.map(property => ({
        ...property,
        images: images.filter(
            image => image.property_id === property.id
        ),
        amenities: amenities
            .filter(amenity => amenity.property_id === property.id)
            .map(({ property_id, ...amenity }) => amenity)
    }));
}
```

**Key observation**: The `attachDetails` function fetches `property_images` which has `image_url` and `is_cover` columns. The images are attached to each property.

### 5. Database Schema: `backend/database/remaining_tables.sql`

```sql
CREATE TABLE IF NOT EXISTS property_images (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT UNSIGNED NOT NULL,
    image_url VARCHAR(1000) NOT NULL,
    cloudinary_public_id VARCHAR(255),
    is_cover BOOLEAN DEFAULT FALSE,
    display_order SMALLINT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_property_images_property
        FOREIGN KEY (property_id)
        REFERENCES properties(id)
        ON DELETE CASCADE,
    INDEX idx_images_property_order (property_id, display_order)
) ENGINE=InnoDB;
```

**Key observation**: `image_url VARCHAR(1000) NOT NULL` - the column exists and should have data.

### 6. Possible Issues

| Issue | Likelihood | Evidence |
|---|---|---|
| No images in database | High | Need to verify |
| image_url is empty string | High | Need to verify |
| images not attached (attachDetails bug) | Medium | Need to verify |
| normalizeProperty handling wrong | Medium | `property.images?.[0]?.image_url` |
| CORS blocking images | Low | Unlikely |
| API response structure mismatch | Medium | Need to check actual response |

### 7. Investigation Steps

**Step 1**: Check if properties have images in the database
```sql
SELECT id, title, (SELECT image_url FROM property_images WHERE property_id = properties.id LIMIT 1) AS first_image
FROM properties;
```

**Step 2**: Check API response structure
- Start the frontend
- Open browser dev tools
- Network tab: fetch `/api/properties`
- Inspect the actual JSON response, specifically the `images` array

**Step 3**: Check normalizeProperty handling
- Verify `property.images` exists and has data
- Verify `property.images[0].image_url` is not empty

**Step 4**: Verify PropertyCard image display
- Confirm `property.image` is set correctly
- Confirm no empty src attributes

### 8. Current Code Path

```
Database property_images table
    ↓
attachDetails() in propertyModel.js
    ↓
API response: { success: true, data: [property, ...] }
    ↓
fetchProperties() in propertyService.js
    ↓
normalizeProperty() maps: image: property.images?.[0]?.image_url || ""
    ↓
HomePage sets: properties state
    ↓
PropertyCard renders: <img src={property.image} ... />
    ↓
If image_url is empty: broken image icon
```

### 9. What Needs Fixing

Based on the audit, I need to verify:
1. Does the database actually have property_image records?
2. What image_url values do they contain?
3. Does the API return images attached to properties?
4. Is normalizeProperty handling the data correctly?
5. Is PropertyCard displaying the image properly?

**Do not guess**. Investigate actual data. Start the backend, query the database, inspect the API response.

---

## NEXT: Verify actual property image data