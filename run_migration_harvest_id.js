// Migration script to add harvest_id column to products table
// Run with: node run_migration_harvest_id.js

const mysql = require('mysql2/promise');

async function runMigration() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'hams_agricultural_system'
    });

    try {
        console.log('Connected to database');

        // Add harvest_id column to products table
        try {
            await conn.execute('ALTER TABLE products ADD COLUMN harvest_id VARCHAR(36) NULL AFTER crop_id');
            console.log('✓ harvest_id column added to products table');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('✓ harvest_id column already exists');
            } else {
                throw err;
            }
        }

        // Add foreign key constraint
        try {
            await conn.execute('ALTER TABLE products ADD CONSTRAINT fk_product_harvest FOREIGN KEY (harvest_id) REFERENCES harvests(id) ON DELETE SET NULL');
            console.log('✓ Foreign key constraint added');
        } catch (err) {
            if (err.code === 'ER_DUP_ALTER') {
                console.log('✓ Foreign key constraint already exists');
            } else {
                console.log('⚠ Could not add foreign key:', err.message);
            }
        }

        // Create index
        try {
            await conn.execute('CREATE INDEX idx_products_harvest_id ON products(harvest_id)');
            console.log('✓ Index created successfully');
        } catch (err) {
            if (err.code === 'ER_DUP_KEYNAME') {
                console.log('✓ Index already exists');
            } else {
                console.log('⚠ Could not create index:', err.message);
            }
        }

        // Update existing products that were created from harvests but lack the link
        // This links products to their harvests based on matching crop_id and harvest_date
        try {
            const [result] = await conn.execute(`
                UPDATE products p
                INNER JOIN harvests h ON p.crop_id = h.crop_id 
                    AND p.harvest_date = h.harvest_date
                    AND p.farmer_id = h.farmer_id
                SET p.harvest_id = h.id
                WHERE p.harvest_id IS NULL
            `);
            console.log(`✓ Linked ${result.affectedRows} existing products to harvests`);
        } catch (err) {
            console.log('⚠ Could not link existing products:', err.message);
        }

        console.log('\n✅ Migration completed successfully!');
        console.log('Products can now be linked to harvests.');

    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    } finally {
        await conn.end();
    }
}

runMigration();
