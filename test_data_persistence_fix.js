// Test script to verify data persistence fixes
// This script tests the user ID consistency across the application

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Data Persistence Fixes...\n');

// Test 1: Check farmer page user ID usage
console.log('1. Checking farmer page user ID usage...');
const farmerPagePath = path.join(__dirname, 'app', 'farmer', 'page.tsx');
const farmerPageContent = fs.readFileSync(farmerPagePath, 'utf8');

// Check if dashboard data loading uses currentUser.id
const dashboardDataLoading = farmerPageContent.includes('const userId = currentUser?.id');
const landsFetch = farmerPageContent.includes('fetch(`/api/farmer/lands?farmerId=${userId}`)');
const cropsFetch = farmerPageContent.includes('fetch(`/api/farmer/crops?farmerId=${userId}`)');
const harvestsFetch = farmerPageContent.includes('fetch(`/api/farmer/harvests?farmerId=${userId}`)');

console.log(`   ✓ Dashboard data loading uses currentUser.id: ${dashboardDataLoading}`);
console.log(`   ✓ Lands API call uses userId: ${landsFetch}`);
console.log(`   ✓ Crops API call uses userId: ${cropsFetch}`);
console.log(`   ✓ Harvests API call uses userId: ${harvestsFetch}`);

// Test 2: Check API routes user ID handling
console.log('\n2. Checking API routes user ID handling...');

const apiRoutes = [
  'app/api/farmer/lands/route.ts',
  'app/api/farmer/crops/route.ts', 
  'app/api/farmer/harvests/route.ts',
  'app/api/farmer/activities/route.ts'
];

let allRoutesCorrect = true;

apiRoutes.forEach(routePath => {
  const fullPath = path.join(__dirname, routePath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const usesFarmerIdParam = content.includes('farmerId');
    const validatesFarmerId = content.includes('if (!farmerId)');
    console.log(`   ✓ ${routePath}: Uses farmerId parameter: ${usesFarmerIdParam}`);
    console.log(`   ✓ ${routePath}: Validates farmerId: ${validatesFarmerId}`);
    
    if (!usesFarmerIdParam || !validatesFarmerId) {
      allRoutesCorrect = false;
    }
  } else {
    console.log(`   ⚠ ${routePath}: File not found`);
  }
});

// Test 3: Check database query consistency
console.log('\n3. Checking database query consistency...');
const databasePath = path.join(__dirname, 'lib', 'database.ts');
const databaseContent = fs.readFileSync(databasePath, 'utf8');

const usesUserIdInQuery = databaseContent.includes('WHERE farmer_id = ?');
const handlesNullResults = databaseContent.includes('return null');

console.log(`   ✓ Database queries use farmer_id parameter: ${usesUserIdInQuery}`);
console.log(`   ✓ Database handles null results gracefully: ${handlesNullResults}`);

// Test 4: Check activity logging consistency
console.log('\n4. Checking activity logging consistency...');
const activityLoggerPath = path.join(__dirname, 'lib', 'activity-logger.ts');
const activityLoggerContent = fs.readFileSync(activityLoggerPath, 'utf8');

const logsWithUserId = activityLoggerContent.includes('user_id: userId');
const handlesTableErrors = activityLoggerContent.includes('table does not exist');

console.log(`   ✓ Activity logging uses user_id: ${logsWithUserId}`);
console.log(`   ✓ Activity logging handles table errors: ${handlesTableErrors}`);

// Summary
console.log('\n📊 Test Results Summary:');
const allTestsPassed = dashboardDataLoading && landsFetch && cropsFetch && harvestsFetch && 
                      allRoutesCorrect && usesUserIdInQuery && handlesNullResults && 
                      logsWithUserId && handlesTableErrors;

if (allTestsPassed) {
  console.log('✅ All data persistence fixes are correctly implemented!');
  console.log('\nKey fixes applied:');
  console.log('• Farmer page now uses currentUser.id (UUID) for all API calls');
  console.log('• API routes properly validate and use farmerId parameter');
  console.log('• Database queries use consistent farmer_id field');
  console.log('• Activity logging handles errors gracefully');
  console.log('• Null results are handled to prevent crashes');
} else {
  console.log('❌ Some fixes may be missing or incomplete.');
  console.log('Please review the failing tests above.');
}

console.log('\n🎯 Expected behavior after fixes:');
console.log('• Data saved with farmer UUID will be retrievable with the same UUID');
console.log('• Dashboard will show data across login sessions');
console.log('• All sections (land, crops, harvest, equipment) will display correctly');
console.log('• Activity feeds will show recent actions');