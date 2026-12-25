// check-images.js
// Run with: node check-images.js
// Requires MySQL running with stay_hub database and stayhub_app/tiger credentials

import pool from './backend/src/config/database.js';

// Set required env vars before connecting
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '3306';
process.env.DB_USER = 'stayhub_app';
process.env.DB_PASSWORD = 'tiger';
process.env.DB_NAME = 'stay_hub';

async function main() {
    try {
        const connection = await pool.getConnection();
        
        // Check properties with images
        const [properties] = await connection.execute(`
            SELECT p.id, p.title, p.city, pi.image_url, pi.is_cover
            FROM properties p
            LEFT JOIN property_images pi ON p.id = pi.property_id
            WHERE p.status = 'published'
            LIMIT 5
        `);
        
        console.log('Properties with images (first 5):');
        console.log(JSON.stringify(properties, null, 2));
        
        // Check totals
        const [count] = await connection.execute(
            'SELECT COUNT(*) as total FROM properties WHERE status = ?', ['published']
        );
        console.log('\nTotal published properties:', count[0].total);
        
        const [withImages] = await connection.execute(
            'SELECT COUNT(DISTINCT p.id) as count FROM properties p INNER JOIN property_images pi ON p.id = pi.property_id WHERE p.status = ?', ['published']
        );
        console.log('Properties with at least one image:', withImages[0].count);
        
        // Check sample image URLs
        console.log('\nSample image URLs:');
        properties.forEach(prop => {
            if (prop.image_url) {
                console.log('  Property', prop.id, ':', prop.image_url.substring(0, 80));
            } else {
                console.log('  Property', prop.id, ': NO IMAGE URL');
            }
        });
        
        connection.release();
        console.log('\nDone.');
    } catch (err) {
        console.error('Database error:', err);
    }
}

main();