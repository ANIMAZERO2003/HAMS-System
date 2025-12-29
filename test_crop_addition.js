// Test script to verify crop addition functionality
const testCropAddition = async () => {
  console.log('Testing crop addition functionality...');
  
  try {
    // Test data for adding a crop
    const cropData = {
      farmer_id: 'farmer001',
      crop_name: 'Tomato Test',
      variety: 'Roma',
      planted_area_hectares: 0.5,
      planting_date: '2024-12-19',
      expected_harvest_date: '2025-03-19',
      current_stage: 'seed',
      health_status: 'good',
      estimated_yield_kg: 1000,
      notes: 'Test crop for functionality verification',
      category: 'Vegetables'
    };

    console.log('Test data:', cropData);

    // Simulate the API call (in a real scenario, this would be a fetch request)
    const response = await fetch('/api/farmer/crops', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cropData)
    });

    const result = await response.json();
    
    console.log('API Response:', result);
    
    if (result.success) {
      console.log('✅ Crop addition test passed!');
      console.log('Created crop ID:', result.data?.id);
    } else {
      console.log('❌ Crop addition test failed:', result.error);
    }
    
  } catch (error) {
    console.error('Error testing crop addition:', error);
  }
};

// Run the test
testCropAddition();