#!/usr/bin/env node

/**
 * Debug script to test crop and harvest creation
 * This will help identify the exact errors occurring
 */

// Try to use node-fetch if available, otherwise use global fetch
let fetch;
try {
  fetch = require('node-fetch');
} catch (error) {
  fetch = global.fetch;
}

if (!fetch) {
  console.error('❌ No fetch available. Please install node-fetch: npm install node-fetch');
  process.exit(1);
}

const API_BASE = 'http://localhost:3000';

// Test user data (farmer)
const testFarmer = {
  id: 'test-farmer-001',
  fullName: 'Test Farmer',
  phone: '+94770000001',
  role: 'farmer'
};

async function testDatabaseConnection() {
  console.log('🔍 Testing database connection...');
  try {
    const response = await fetch(`${API_BASE}/api/farmer/crops?farmerId=${testFarmer.id}`);
    const data = await response.json();
    console.log('✅ Database connection successful');
    console.log('📊 Crops data:', data);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

async function testCreateCrop() {
  console.log('\n🌱 Testing crop creation...');
  
  const cropData = {
    farmer_id: testFarmer.id,
    crop_name: 'Tomatoes',
    variety: 'Roma',
    planted_area_hectares: 0.5,
    planting_date: '2024-12-01',
    expected_harvest_date: '2024-12-31',
    current_stage: 'seed',
    health_status: 'good',
    estimated_yield_kg: 100,
    notes: 'Test crop creation',
    category: 'Vegetables'
  };

  try {
    console.log('📤 Sending crop data:', cropData);
    
    const response = await fetch(`${API_BASE}/api/farmer/crops`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cropData)
    });

    const result = await response.json();
    console.log('📥 Response status:', response.status);
    console.log('📥 Response data:', result);

    if (!response.ok) {
      console.error('❌ Crop creation failed with error:', result.error);
      return false;
    }

    console.log('✅ Crop created successfully!');
    return result;
  } catch (error) {
    console.error('❌ Crop creation failed with exception:', error.message);
    return false;
  }
}

async function testCreateHarvest(cropId) {
  console.log('\n🌾 Testing harvest creation...');
  
  if (!cropId) {
    console.error('❌ No crop ID provided for harvest test');
    return false;
  }

  const harvestData = {
    farmer_id: testFarmer.id,
    crop_id: cropId,
    harvest_date: '2024-12-15',
    area_harvested_hectares: 0.5,
    total_yield_kg: 95,
    quality: 'A',
    harvest_method: 'manual',
    notes: 'Test harvest creation'
  };

  try {
    console.log('📤 Sending harvest data:', harvestData);
    
    const response = await fetch(`${API_BASE}/api/farmer/harvests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(harvestData)
    });

    const result = await response.json();
    console.log('📥 Response status:', response.status);
    console.log('📥 Response data:', result);

    if (!response.ok) {
      console.error('❌ Harvest creation failed with error:', result.error);
      return false;
    }

    console.log('✅ Harvest created successfully!');
    return result;
  } catch (error) {
    console.error('❌ Harvest creation failed with exception:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting HAMS Farmer CRUD Debug Tests\n');
  console.log('=' * 50);

  // Test database connection
  const dbConnected = await testDatabaseConnection();
  if (!dbConnected) {
    console.log('\n❌ Cannot proceed without database connection');
    return;
  }

  // Test crop creation
  const cropResult = await testCreateCrop();
  let cropId = null;
  
  if (cropResult && cropResult.success && cropResult.data) {
    cropId = cropResult.data.id;
    console.log(`\n🎯 Created crop with ID: ${cropId}`);
  }

  // Test harvest creation (only if crop was created successfully)
  if (cropId) {
    await testCreateHarvest(cropId);
  } else {
    console.log('\n⚠️  Skipping harvest test due to crop creation failure');
  }

  console.log('\n' + '=' * 50);
  console.log('🏁 Debug tests completed!');
}

// Run the tests
runTests().catch(console.error);