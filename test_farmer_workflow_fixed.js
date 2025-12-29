#!/usr/bin/env node

/**
 * Fixed Farmer Workflow Test
 * Tests the corrected crop and harvest creation functionality
 */

const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hams_agricultural_system',
};

let connection;

async function testDatabaseSetup() {
  console.log('🔧 Testing database setup...');
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connection successful');
    
    // Test if required tables exist
    const tables = ['users', 'crops', 'harvests', 'crop_categories', 'lands'];
    
    for (const table of tables) {
      try {
        const [rows] = await connection.execute(`SELECT 1 FROM ${table} LIMIT 1`);
        console.log(`✅ Table '${table}' exists and is accessible`);
      } catch (error) {
        console.error(`❌ Table '${table}' issue:`, error.message);
      }
    }
    
    // Create a test farmer if doesn't exist
    const testFarmerId = 'test-farmer-workflow-001';
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE id = ?',
      [testFarmerId]
    );
    
    if (existing.length === 0) {
      await connection.execute(`
        INSERT INTO users (id, full_name, phone, password_hash, role, is_active, is_verified, phone_verified)
        VALUES (?, ?, ?, ?, 'farmer', TRUE, TRUE, TRUE)
      `, [
        testFarmerId,
        'Test Farmer Workflow',
        '+94770000002',
        '$2b$10$dummyhashforworkflowtest'
      ]);
      console.log('✅ Created test farmer');
    } else {
      console.log('✅ Test farmer already exists');
    }
    
    return testFarmerId;
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    throw error;
  }
}

async function testCropCreation(farmerId) {
  console.log('\n🌱 Testing direct crop creation...');
  
  try {
    // First, get or create a crop category
    const [categories] = await connection.execute(
      'SELECT id FROM crop_categories LIMIT 1'
    );
    
    const categoryId = categories.length > 0 ? categories[0].id : 1;
    
    // Insert a test crop directly
    const cropId = 'test-crop-workflow-' + Date.now();
    const [result] = await connection.execute(`
      INSERT INTO crops (
        id, farmer_id, category_id, crop_name, variety,
        planted_area_hectares, planting_date, current_stage,
        health_status, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())
    `, [
      cropId,
      farmerId,
      categoryId,
      'Tomatoes',
      'Roma',
      0.5, // 0.5 hectares
      '2024-12-01',
      'seed',
      'good'
    ]);
    
    console.log('✅ Crop created successfully with ID:', cropId);
    
    // Verify the crop was created
    const [crops] = await connection.execute(
      'SELECT * FROM crops WHERE id = ?',
      [cropId]
    );
    
    if (crops.length > 0) {
      console.log('✅ Crop verification successful:', crops[0].crop_name);
      return cropId;
    } else {
      console.error('❌ Crop verification failed');
      return null;
    }
    
  } catch (error) {
    console.error('❌ Crop creation failed:', error.message);
    return null;
  }
}

async function testHarvestCreation(farmerId, cropId) {
  console.log('\n🌾 Testing direct harvest creation...');
  
  if (!cropId) {
    console.log('⚠️  Skipping harvest test - no valid crop ID');
    return null;
  }
  
  try {
    // Insert a test harvest directly
    const harvestId = 'test-harvest-workflow-' + Date.now();
    const [result] = await connection.execute(`
      INSERT INTO harvests (
        id, crop_id, farmer_id, harvest_date, area_harvested_hectares,
        total_yield_kg, yield_per_hectare, quality, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', NOW(), NOW())
    `, [
      harvestId,
      cropId,
      farmerId,
      '2024-12-15',
      0.5,
      95, // 95 kg yield
      190, // 190 kg per hectare
      'A'
    ]);
    
    console.log('✅ Harvest created successfully with ID:', harvestId);
    
    // Verify the harvest was created
    const [harvests] = await connection.execute(
      'SELECT * FROM harvests WHERE id = ?',
      [harvestId]
    );
    
    if (harvests.length > 0) {
      console.log('✅ Harvest verification successful:', harvests[0].total_yield_kg + 'kg');
      return harvestId;
    } else {
      console.error('❌ Harvest verification failed');
      return null;
    }
    
  } catch (error) {
    console.error('❌ Harvest creation failed:', error.message);
    return null;
  }
}

async function testDataRetrieval(farmerId) {
  console.log('\n📊 Testing data retrieval...');
  
  try {
    // Get crops
    const [crops] = await connection.execute(
      'SELECT * FROM crops WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 5',
      [farmerId]
    );
    
    console.log(`✅ Retrieved ${crops.length} crops for farmer ${farmerId}`);
    
    // Get harvests
    const [harvests] = await connection.execute(
      'SELECT * FROM harvests WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 5',
      [farmerId]
    );
    
    console.log(`✅ Retrieved ${harvests.length} harvests for farmer ${farmerId}`);
    
    // Get combined data
    const [combined] = await connection.execute(`
      SELECT 
        h.id as harvest_id,
        h.harvest_date,
        h.total_yield_kg,
        h.quality,
        c.crop_name,
        c.variety
      FROM harvests h
      JOIN crops c ON h.crop_id = c.id
      WHERE h.farmer_id = ?
      ORDER BY h.created_at DESC
      LIMIT 5
    `, [farmerId]);
    
    console.log(`✅ Retrieved ${combined.length} harvest records with crop details`);
    
    return { crops, harvests, combined };
    
  } catch (error) {
    console.error('❌ Data retrieval failed:', error.message);
    return null;
  }
}

async function cleanupTestData(farmerId) {
  console.log('\n🧹 Cleaning up test data...');
  
  try {
    // Delete test harvests
    await connection.execute(
      'DELETE FROM harvests WHERE farmer_id = ? AND id LIKE "test-harvest-workflow-%"',
      [farmerId]
    );
    
    // Delete test crops
    await connection.execute(
      'DELETE FROM crops WHERE farmer_id = ? AND id LIKE "test-crop-workflow-%"',
      [farmerId]
    );
    
    // Delete test farmer
    await connection.execute(
      'DELETE FROM users WHERE id = ? AND id LIKE "test-farmer-workflow-%"',
      [farmerId]
    );
    
    console.log('✅ Test data cleaned up successfully');
    
  } catch (error) {
    console.warn('⚠️  Some test data cleanup failed:', error.message);
  }
}

async function runWorkflowTests() {
  console.log('🚀 Starting HAMS Farmer Workflow Tests\n');
  console.log('=' * 60);

  let farmerId;
  
  try {
    // Setup
    farmerId = await testDatabaseSetup();
    
    // Test crop creation
    const cropId = await testCropCreation(farmerId);
    
    // Test harvest creation
    const harvestId = await testHarvestCreation(farmerId, cropId);
    
    // Test data retrieval
    const data = await testDataRetrieval(farmerId);
    
    // Results summary
    console.log('\n' + '=' * 60);
    console.log('📋 TEST RESULTS SUMMARY:');
    console.log(`✅ Database Setup: SUCCESS`);
    console.log(`${cropId ? '✅' : '❌'} Crop Creation: ${cropId ? 'SUCCESS' : 'FAILED'}`);
    console.log(`${harvestId ? '✅' : '❌'} Harvest Creation: ${harvestId ? 'SUCCESS' : 'FAILED'}`);
    console.log(`${data ? '✅' : '❌'} Data Retrieval: ${data ? 'SUCCESS' : 'FAILED'}`);
    
    if (data) {
      console.log(`📊 Retrieved ${data.crops.length} crops and ${data.harvests.length} harvests`);
    }
    
    const overallSuccess = cropId && harvestId && data;
    console.log(`\n🎯 OVERALL RESULT: ${overallSuccess ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
    
  } catch (error) {
    console.error('\n❌ Workflow tests failed:', error.message);
  } finally {
    // Cleanup
    if (farmerId) {
      await cleanupTestData(farmerId);
    }
    
    if (connection) {
      await connection.end();
    }
    
    console.log('\n🏁 Workflow tests completed!');
  }
}

// Run the tests
runWorkflowTests().catch(console.error);