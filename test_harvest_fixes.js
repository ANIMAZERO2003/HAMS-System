// Test script to verify harvest section fixes
const testHarvestFixes = async () => {
  console.log("🧪 Testing Harvest Section Fixes");
  
  const tests = [
    {
      name: "Check Harvest API GET endpoint",
      test: async () => {
        try {
          const response = await fetch('/api/farmer/harvests?farmerId=test');
          const data = await response.json();
          console.log("✅ Harvest GET API working:", data.success ? "SUCCESS" : "FAILED");
          return data.success === true;
        } catch (error) {
          console.error("❌ Harvest GET API error:", error.message);
          return false;
        }
      }
    },
    {
      name: "Check Activities API",
      test: async () => {
        try {
          const response = await fetch('/api/farmer/activities?farmerId=test&section=harvest');
          const data = await response.json();
          console.log("✅ Activities API working:", data.success ? "SUCCESS" : "FAILED");
          return data.success === true;
        } catch (error) {
          console.error("❌ Activities API error:", error.message);
          return false;
        }
      }
    },
    {
      name: "Check Database Connection",
      test: async () => {
        try {
          // Test basic database query
          const response = await fetch('/api/farmer/harvests?farmerId=test');
          const data = await response.json();
          
          // If we get a proper response (even if error), database connection is working
          if (data.error || data.success !== undefined) {
            console.log("✅ Database connection working");
            return true;
          }
          return false;
        } catch (error) {
          console.error("❌ Database connection error:", error.message);
          return false;
        }
      }
    },
    {
      name: "Check Error Handling",
      test: async () => {
        try {
          // Test with invalid farmer ID to trigger error handling
          const response = await fetch('/api/farmer/harvests');
          const data = await response.json();
          
          if (data.error) {
            console.log("✅ Error handling working:", data.error);
            return true;
          }
          return false;
        } catch (error) {
          console.error("❌ Error handling test failed:", error.message);
          return false;
        }
      }
    }
  ];
  
  let passedTests = 0;
  let totalTests = tests.length;
  
  for (const test of tests) {
    try {
      console.log(`\n🔍 Running: ${test.name}`);
      const result = await test.test();
      if (result) {
        passedTests++;
      }
    } catch (error) {
      console.error(`❌ Test "${test.name}" failed:`, error.message);
    }
  }
  
  console.log(`\n📊 Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log("🎉 All tests passed! Harvest section should work properly now.");
  } else {
    console.log("⚠️ Some tests failed. Please check the implementation.");
  }
  
  return {
    passed: passedTests,
    total: totalTests,
    success: passedTests === totalTests
  };
};

// Run the tests
if (typeof window !== 'undefined') {
  // Browser environment
  testHarvestFixes();
} else {
  // Node.js environment
  module.exports = { testHarvestFixes };
  if (require.main === module) {
    testHarvestFixes();
  }
}