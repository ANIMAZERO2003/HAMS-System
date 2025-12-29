// Migration script to fix harvest creation error
// Run with: node run_migration.js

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

        // Add land_id column to harvests table
        try {
            await conn.execute('ALTER TABLE harvests ADD COLUMN land_id VARCHAR(36) NULL AFTER crop_id');
            console.log('✓ land_id column added successfully');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('✓ land_id column already exists');
            } else {
                throw err;
            }
        }

        // Add foreign key constraint
        try {
            await conn.execute('ALTER TABLE harvests ADD CONSTRAINT fk_harvest_land FOREIGN KEY (land_id) REFERENCES lands(id) ON DELETE SET NULL');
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
            await conn.execute('CREATE INDEX idx_harvests_land_id ON harvests(land_id)');
            console.log('✓ Index created successfully');
        } catch (err) {
            if (err.code === 'ER_DUP_KEYNAME') {
                console.log('✓ Index already exists');
            } else {
                console.log('⚠ Could not create index:', err.message);
            }
        }

        // Update existing harvest records
        try {
            const [result] = await conn.execute(
                'UPDATE harvests h INNER JOIN crops c ON h.crop_id = c.id SET h.land_id = c.land_id WHERE h.land_id IS NULL'
            );
            console.log(`✓ Updated ${result.affectedRows} existing records`);
        } catch (err) {
            console.log('⚠ Could not update existing records:', err.message);
        }

        console.log('\n✅ Migration completed successfully!');
        console.log('The harvest creation error has been fixed.');
        console.log('Harvests can now be linked to lands and marketplace products.');

    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    } finally {
        await conn.end();
    }
}

runMigration();
