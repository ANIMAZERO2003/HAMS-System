#!/usr/bin/env node

/**
 * HAMS Database Setup Script
 * Sets up the MySQL database with the updated schema
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hams_agricultural_system',
};

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🌱 HAMS Database Setup');
    console.log('=======================');
    
    // Connect to MySQL server (without selecting database initially)
    console.log('📡 Connecting to MySQL server...');
    connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
    });
    
    console.log('✅ Connected to MySQL server successfully');
    
    // Create database if it doesn't exist
    console.log('🏗️  Creating database...');
    await connection.execute(
      `CREATE DATABASE IF NOT EXISTS ${dbConfig.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`✅ Database '${dbConfig.database}' created or already exists`);
    
    // Select the database
    await connection.execute(`USE ${dbConfig.database}`);
    console.log(`📂 Using database: ${dbConfig.database}`);
    
    // Read the SQL schema file
    const schemaPath = path.join(__dirname, 'hams_updated_database_schema.sql');
    
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found: ${schemaPath}`);
    }
    
    const sqlContent = fs.readFileSync(schemaPath, 'utf8');
    
    // Split SQL into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--') && !stmt.startsWith('/*'));
    
    console.log(`📝 Executing ${statements.length} SQL statements...`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      try {
        await connection.execute(statement);
        successCount++;
        
        // Show progress for major operations
        if (statement.toUpperCase().includes('CREATE TABLE')) {
          const tableName = statement.match(/CREATE TABLE\s+(\w+)/i)?.[1];
          if (tableName) {
            console.log(`  ✅ Created table: ${tableName}`);
          }
        } else if (statement.toUpperCase().includes('INSERT INTO')) {
          const tableName = statement.match(/INSERT INTO\s+(\w+)/i)?.[1];
          if (tableName) {
            console.log(`  ✅ Inserted data into: ${tableName}`);
          }
        } else if (statement.toUpperCase().includes('CREATE PROCEDURE')) {
          console.log(`  ✅ Created stored procedure`);
        } else if (statement.toUpperCase().includes('CREATE TRIGGER')) {
          console.log(`  ✅ Created trigger`);
        } else if (statement.toUpperCase().includes('CREATE VIEW')) {
          const viewName = statement.match(/CREATE VIEW\s+(\w+)/i)?.[1];
          if (viewName) {
            console.log(`  ✅ Created view: ${viewName}`);
          }
        }
        
      } catch (error) {
        errorCount++;
        console.error(`  ❌ Error in statement ${i + 1}: ${error.message}`);
        console.error(`     Statement: ${statement.substring(0, 100)}...`);
      }
    }
    
    // Verify setup
    console.log('\n🔍 Verifying database setup...');
    
    // Check core tables
    const coreTables = [
      'users', 'grama_sewa_divisions', 'crop_categories', 
      'product_categories', 'id_counters', 'system_settings'
    ];
    
    for (const table of coreTables) {
      try {
        const [rows] = await connection.execute(`SHOW TABLES LIKE '${table}'`);
        if (rows.length > 0) {
          console.log(`  ✅ Table '${table}' exists`);
        } else {
          console.log(`  ❌ Table '${table}' missing`);
        }
      } catch (error) {
        console.log(`  ❌ Error checking table '${table}': ${error.message}`);
      }
    }
    
    // Check default admin account
    try {
      const [adminRows] = await connection.execute(
        'SELECT id, full_name, phone, role FROM users WHERE role = "admin" LIMIT 1'
      );
      if (adminRows.length > 0) {
        const admin = adminRows[0];
        console.log(`  ✅ Default admin account exists: ${admin.full_name} (${admin.phone})`);
      } else {
        console.log('  ⚠️  No admin account found');
      }
    } catch (error) {
      console.log(`  ❌ Error checking admin account: ${error.message}`);
    }
    
    // Check ID counters
    try {
      const [counterRows] = await connection.execute('SELECT * FROM id_counters');
      console.log('  ✅ ID generation system initialized');
      counterRows.forEach(counter => {
        console.log(`     ${counter.id_type}: ${counter.current_counter}`);
      });
    } catch (error) {
      console.log(`  ❌ Error checking ID counters: ${error.message}`);
    }
    
    // Check sample data
    const sampleTables = ['grama_sewa_divisions', 'crop_categories', 'product_categories'];
    for (const table of sampleTables) {
      try {
        const [rows] = await connection.execute(`SELECT COUNT(*) as count FROM ${table}`);
        const count = rows[0].count;
        console.log(`  ✅ Table '${table}' has ${count} records`);
      } catch (error) {
        console.log(`  ❌ Error checking ${table}: ${error.message}`);
      }
    }
    
    // Summary
    console.log('\n📊 Setup Summary');
    console.log('================');
    console.log(`Total statements: ${statements.length}`);
    console.log(`Successful: ${successCount}`);
    console.log(`Failed: ${errorCount}`);
    
    if (errorCount === 0) {
      console.log('\n🎉 Database setup completed successfully!');
      console.log('\n📋 Next steps:');
      console.log('1. Update your environment variables (.env file)');
      console.log('2. Configure your Next.js application to use the database');
      console.log('3. Start your development server');
      console.log('4. Test the registration and login functionality');
      
      console.log('\n🔐 Default Admin Credentials:');
      console.log('Phone: +94770000000');
      console.log('Password: password123');
      
      console.log('\n📝 Important Notes:');
      console.log('• Auto-generated farmer IDs will be F1, F2, F3...');
      console.log('• Auto-generated customer IDs will be C1, C2, C3...');
      console.log('• Only admins can register farmers');
      console.log('• Customer registration does not require email');
      
    } else {
      console.log('\n⚠️  Setup completed with errors. Please check the logs above.');
      console.log('You may need to manually fix some issues before proceeding.');
    }
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure MySQL server is running');
    console.error('2. Check your database credentials in the config');
    console.error('3. Ensure you have CREATE DATABASE privileges');
    console.error('4. Verify the schema file exists and is readable');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Run setup if called directly
if (require.main === module) {
  setupDatabase()
    .then(() => {
      console.log('\n✅ Setup completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupDatabase };