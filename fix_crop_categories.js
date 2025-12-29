#!/usr/bin/env node

/**
 * Check crop categories and fix the foreign key issue
 */

const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hams_agricultural_system',
};

async function checkAndFixCropCategories() {
  console.log('🔧 Checking crop categories...');
  
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    // Check existing categories
    const [categories] = await connection.execute('SELECT * FROM crop_categories ORDER BY id');
    console.log('📋 Existing categories:');
    categories.forEach(cat => {
      console.log(`  ID: ${cat.id}, Name: ${cat.name}`);
    });
    
    if (categories.length === 0) {
      console.log('📝 No categories found, inserting default categories...');
      
      await connection.execute(`
        INSERT INTO crop_categories (name, description, icon) VALUES
        ('Rice', 'Rice varieties and grains', '🌾'),
        ('Vegetables', 'Fresh vegetables', '🥬'),
        ('Fruits', 'Fresh fruits', '🍎'),
        ('Spices', 'Spices and herbs', '🌿'),
        ('Pulses', 'Lentils and pulses', '🫘'),
        ('Oil Seeds', 'Oil seed crops', '🌻'),
        ('Root Crops', 'Root vegetables', '🥕'),
        ('Leafy Greens', 'Leafy vegetables', '🥬'),
        ('Cash Crops', 'Commercial crops', '💰')
      `);
      
      console.log('✅ Default categories inserted');
    } else {
      console.log('✅ Categories exist, using existing data');
    }
    
    // Verify the fix
    const [updatedCategories] = await connection.execute('SELECT * FROM crop_categories ORDER BY id LIMIT 5');
    console.log('\n📋 Available categories for use:');
    updatedCategories.forEach(cat => {
      console.log(`  ID: ${cat.id}, Name: ${cat.name}`);
    });
    
    return updatedCategories[0]?.id || 1;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

checkAndFixCropCategories().catch(console.error);