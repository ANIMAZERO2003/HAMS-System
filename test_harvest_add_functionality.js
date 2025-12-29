// Test script to verify harvest add functionality
const testHarvestAddFunctionality = async () => {
  console.log("🧪 Testing Harvest Add Functionality");
  
  try {
    // First, let's test the complete flow by creating a test farmer, land, crop, and harvest
    const farmerId = 'test_farmer_' + Date.now();
    
    console.log("1. Testing land creation...");
    const landResponse = await fetch('http://localhost:3000/api/farmer/lands', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        farmer_id: farmerId,
        land_title: 'Test Land',
        land_type: 'vegetable',
        total_area_hectares: 1.0,
        cultivated_area_hectares: 1.0,
        soil_type: 'clay-loam',
        ownership_type: 'owned',
        address: 'Test Address',
        description: 'Test land for harvest testing'
      })
    });
    
    const landResult = await landResponse.json();
    console.log("Land creation result:", landResult.success ? "SUCCESS" : "FAILED", landResult.error || "");
    
    if (!landResult.success) {
      console.log("❌ Cannot proceed with test - land creation failed");
      return false;
    }
    
    const landId = landResult.data?.id;
    console.log("Created land with ID:", landId);
    
    console.log("2. Testing crop creation...");
    const cropResponse = await fetch('http://localhost:3000/api/farmer/crops', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        farmer_id: farmerId,
        land_id: landId,
        crop_name: 'Tomato',
        variety: 'Cherry',
        planted_area_hectares: 0.5,
        planting_date: '2024-01-15',
        expected_harvest_date: '2024-04-15',
        current_stage: 'flowering',
        health_status: 'good',
        estimated_yield_kg: 100,
        notes: 'Test crop for harvest testing',
        category: 'Vegetables'
      })
    });
    
    const cropResult = await cropResponse.json();
    console.log("Crop creation result:", cropResult.success ? "SUCCESS" : "FAILED", cropResult.error || "");
    
    if (!cropResult.success) {
      console.log("❌ Cannot proceed with test - crop creation failed");
      return false;
    }
    
    const cropId = cropResult.data?.id;
    console.log("Created crop with ID:", cropId);
    
    console.log("3. Testing harvest creation...");
    const harvestResponse = await fetch('http://localhost:3000/api/farmer/harvests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        farmer_id: farmerId,
        crop_id: cropId,
        harvest_date: '2024-04-15',
        area_harvested_hectares: 0.5,
        total_yield_kg: 85,
        quality: 'A',
        harvest_method: 'manual',
        notes: 'Test harvest record'
      })
    });
    
    const harvestResult = await harvestResponse.json();
    console.log("Harvest creation result:", harvestResult.success ? "SUCCESS" : "FAILED");
    
    if (harvestResult.success) {
      console.log("✅ Harvest created successfully:", harvestResult.data?.harvest?.id);
      
      console.log("4. Testing harvest retrieval...");
      const getHarvestResponse = await fetch(`http://localhost:3000/api/farmer/harvests?farmerId=${farmerId}`);
      const getHarvestResult = await getHarvestResponse.json();
      
      if (getHarvestResult.success && getHarvestResult.data.length > 0) {
        console.log("✅ Harvest retrieval successful. Found", getHarvestResult.data.length, "harvest(s)");
        return true;
      } else {
        console.log("❌ Harvest retrieval failed or no harvests found");
        return false;
      }
    } else {
      console.log("❌ Harvest creation failed:", harvestResult.error);
      return false;
    }
    
  } catch (error) {
    console.error("❌ Test failed with error:", error.message);
    return false;
  }
};

// Run the test
if (typeof window !== 'undefined') {
  // Browser environment
  testHarvestAddFunctionality();
} else {
  // Node.js environment
  module.exports = { testHarvestAddFunctionality };
  if (require.main === module) {
    testHarvestAddFunctionality();
  }
}