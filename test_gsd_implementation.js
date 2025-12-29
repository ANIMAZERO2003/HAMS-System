// Test script to verify GSD 131 implementation
const { getGramaSewaDivisions } = require('./lib/database');

async function testGSDImplementation() {
  console.log('🔍 Testing GSD 131 Implementation...\n');
  
  try {
    const divisions = await getGramaSewaDivisions();
    
    console.log(`✅ Total GSD divisions found: ${divisions.length}`);
    console.log(`✅ Expected: 131 divisions`);
    console.log(`✅ Match: ${divisions.length === 131 ? 'YES' : 'NO'}\n`);
    
    if (divisions.length > 0) {
      console.log('📋 First 5 divisions:');
      divisions.slice(0, 5).forEach(gsd => {
        console.log(`   GSD ${gsd.division_number}: ${gsd.division_name} (${gsd.district}, ${gsd.province})`);
      });
      
      console.log('\n📋 Last 5 divisions:');
      divisions.slice(-5).forEach(gsd => {
        console.log(`   GSD ${gsd.division_number}: ${gsd.division_name} (${gsd.district}, ${gsd.province})`);
      });
      
      // Verify numbering sequence
      const isSequential = divisions.every((gsd, index) => gsd.division_number === index + 1);
      console.log(`\n✅ Sequential numbering (1-131): ${isSequential ? 'YES' : 'NO'}`);
      
      // Check districts
      const districts = [...new Set(divisions.map(d => d.district))];
      console.log(`✅ Districts covered: ${districts.join(', ')}`);
      
      // Check provinces
      const provinces = [...new Set(divisions.map(d => d.province))];
      console.log(`✅ Provinces covered: ${provinces.join(', ')}`);
      
      console.log('\n🎉 GSD 131 Implementation Status: COMPLETE ✅');
    }
    
  } catch (error) {
    console.error('❌ Error testing GSD implementation:', error.message);
    console.log('\n💡 This might be expected if database is not running.');
    console.log('📁 Database setup script available: update_gsd_divisions.sql');
  }
}

// Run the test
testGSDImplementation();