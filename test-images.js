// Simple test to check property images
import pool from './backend/src/config/database.js';

async function test() {
    try {
        // Check properties with images
        const [properties] = await pool.execute(`
            SELECT p.id, p.title, p.city, pi.image_url, pi.is_cover
            FROM properties p
            LEFT JOIN property_images pi ON p.id = pi.property_id
            WHERE p.status = 'published'
            LIMIT 5
        `);
        
        console.log('Properties with images:');
        console.log(JSON.stringify(properties, null, 2));
        
        // Check how many properties have images
        const [count] = await pool.execute(
            `SELECT COUNT(*) as total FROM properties WHERE status = 'published'`
        );
        console.log('\nTotal published properties:', count[0].total);
        
        const [withImages] = await pool.execute(
            `SELECT COUNT(DISTINCT p.id) as count FROM properties p
             INNER JOIN property_images pi ON p.id = pi.property_id
             WHERE p.status = 'published'`
        );
        console.log('Properties with at least one image:', withImages[0].count);
        
    } catch (err) {
        console.error('Database error:', err);
    } finally {
        pool.end();
    }
}

test();