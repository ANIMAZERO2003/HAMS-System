// Test script to verify crop selection fix
console.log('Testing crop selection validation logic...');

// Mock data similar to what the app uses
const crops = [
  { id: 1, name: 'Rice', variety: 'Basmati' },
  { id: 2, name: 'Wheat', variety: 'Durum' },
  { id: 3, name: 'Corn', variety: 'Sweet' }
];

const lands = [
  { id: 1, name: 'North Field', size: 5.2 },
  { id: 2, name: 'South Field', size: 3.8 }
];

// Test the OLD problematic logic
console.log('\n--- Testing OLD logic (problematic) ---');
function testOldLogic(harvestForm) {
  const selectedCrop = crops.find((c) => c.id === Number.parseInt(harvestForm.crop_id));
  if (!selectedCrop) {
    console.log('❌ OLD: Crop validation failed for ID:', harvestForm.crop_id);
    return false;
  }
  console.log('✅ OLD: Crop validation passed for:', selectedCrop.name);
  return true;
}

// Test the NEW fixed logic
console.log('\n--- Testing NEW logic (fixed) ---');
function testNewLogic(harvestForm) {
  const selectedCrop = crops.find((c) => c.id.toString() === harvestForm.crop_id);
  if (!selectedCrop) {
    console.log('❌ NEW: Crop validation failed for ID:', harvestForm.crop_id);
    return false;
  }
  console.log('✅ NEW: Crop validation passed for:', selectedCrop.name);
  return true;
}

// Test cases
const testCases = [
  { crop_id: "1", land_id: "1" },
  { crop_id: "2", land_id: "2" },
  { crop_id: "3", land_id: "1" },
  { crop_id: "999", land_id: "1" } // Invalid crop ID
];

console.log('\n=== Running Tests ===');
testCases.forEach((testCase, index) => {
  console.log(`\n--- Test Case ${index + 1} ---`);
  console.log('Testing with crop_id:', testCase.crop_id);
  
  console.log('OLD Logic:');
  testOldLogic(testCase);
  
  console.log('NEW Logic:');
  testNewLogic(testCase);
});

console.log('\n=== Test Complete ===');
console.log('The fix ensures string-to-string comparison which matches how Select components work.');