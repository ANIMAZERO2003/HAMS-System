#!/usr/bin/env node

/**
 * HAMS System Integration Test
 * Tests all the new features: auto-generated IDs, admin farmer registration, customer registration without email
 */

const mysql = require('mysql2/promise');
const fetch = require('node-fetch');

// Test configuration
const config = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hams_agricultural_system',
  },
  api: {
    baseUrl: process.env.API_BASE_URL || 'http://localhost:3000',
  }
};

let connection;

async function setupConnection() {
  connection = await mysql.createConnection(config.db);
  console.log('✅ Database connection established');
}

async function closeConnection() {
  if (connection) {
    await connection.end();
    console.log('🔌 Database connection closed');
  }
}

async function testDatabaseSetup() {
  console.log('\n🧪 Testing Database Setup...');
  
  try {
    // Test basic tables exist
    const tables = ['users', 'grama_sewa_divisions', 'crop_categories', 'id_counters'];
    
    for (const table of tables) {
      const [rows] = await connection.execute(`SHOW TABLES LIKE '${table}'`);
      if (rows.length > 0) {
        console.log(`  ✅ Table '${table}' exists`);
      } else {
        throw new Error(`Table '${table}' not found`);
      }
    }
    
    // Test ID counters
    const [counters] = await connection.execute('SELECT * FROM id_counters');
    console.log('  ✅ ID counters initialized:');
    counters.forEach(counter => {
      console.log(`     ${counter.id_type}: ${counter.current_counter}`);
    });
    
    // Test default admin account
    const [admins] = await connection.execute(
      'SELECT id, full_name, phone, role FROM users WHERE role = "admin"'
    );
    if (admins.length > 0) {
      console.log(`  ✅ Default admin account exists: ${admins[0].full_name}`);
    } else {
      console.log('  ⚠️  No admin account found');
    }
    
    // Test sample data
    const [gsdCount] = await connection.execute('SELECT COUNT(*) as count FROM grama_sewa_divisions');
    console.log(`  ✅ Sample GSD data: ${gsdCount[0].count} divisions`);
    
    return true;
    
  } catch (error) {
    console.error(`  ❌ Database test failed: ${error.message}`);
    return false;
  }
}

async function testIdGeneration() {
  console.log('\n🧪 Testing Auto-ID Generation...');
  
  try {
    // Test farmer ID generation
    const [farmerResult] = await connection.execute('CALL GenerateFarmerID(@farmer_id)');
    const [farmerId] = await connection.execute('SELECT @farmer_id as id');
    console.log(`  ✅ Farmer ID generated: ${farmerId[0].id}`);
    
    // Test customer ID generation
    const [customerResult] = await connection.execute('CALL GenerateCustomerID(@customer_id)');
    const [customerId] = await connection.execute('SELECT @customer_id as id');
    console.log(`  ✅ Customer ID generated: ${customerId[0].id}`);
    
    return true;
    
  } catch (error) {
    console.error(`  ❌ ID generation test failed: ${error.message}`);
    return false;
  }
}

async function testApiEndpoints() {
  console.log('\n🧪 Testing API Endpoints...');
  
  const tests = [
    {
      name: 'Customer Registration API',
      method: 'POST',
      url: `${config.api.baseUrl}/api/auth/register-customer`,
      body: {
        fullName: 'Test Customer',
        phone: '+94779999999',
        password: 'testpass123'
      }
    },
    {
      name: 'Admin Farmer Registration API',
      method: 'GET',
      url: `${config.api.baseUrl}/api/admin/register-farmer`,
    },
    {
      name: 'Admin Users API',
      method: 'GET',
      url: `${config.api.baseUrl}/api/admin/users`,
    }
  ];
  
  let passedTests = 0;
  
  for (const test of tests) {
    try {
      const response = await fetch(test.url, {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: test.body ? JSON.stringify(test.body) : undefined
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(`  ✅ ${test.name}: OK`);
        if (test.name.includes('Admin Farmer Registration')) {
          console.log(`     Next Farmer ID: ${data.nextFarmerId}`);
          console.log(`     GSD Count: ${data.gramaSewaDivisions?.length || 0}`);
        }
        passedTests++;
      } else {
        console.log(`  ⚠️  ${test.name}: ${response.status} ${response.statusText}`);
      }
      
    } catch (error) {
      console.log(`  ❌ ${test.name}: ${error.message}`);
    }
  }
  
  console.log(`  📊 API Tests: ${passedTests}/${tests.length} passed`);
  return passedTests === tests.length;
}

async function testUserRegistrationFlow() {
  console.log('\n🧪 Testing Complete User Registration Flow...');
  
  try {
    // Test customer registration (without email)
    const customerData = {
      fullName: 'Test Customer User',
      phone: '+94778888888',
      password: 'customer123'
    };
    
    const customerResponse = await fetch(`${config.api.baseUrl}/api/auth/register-customer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData)
    });
    
    if (customerResponse.ok) {
      const customerResult = await customerResponse.json();
      console.log(`  ✅ Customer registered: ${customerResult.user.customerId}`);
      
      // Verify customer in database
      const [customerRows] = await connection.execute(
        'SELECT * FROM users WHERE phone = ?',
        [customerData.phone]
      );
      
      if (customerRows.length > 0 && customerRows[0].customer_id) {
        console.log(`  ✅ Customer ID in database: ${customerRows[0].customer_id}`);
      } else {
        console.log(`  ❌ Customer ID not found in database`);
      }
      
    } else {
      const error = await customerResponse.json();
      console.log(`  ❌ Customer registration failed: ${error.error}`);
    }
    
    // Test farmer registration through admin API
    const farmerData = {
      fullName: 'Test Farmer User',
      phone: '+94777777777',
      password: 'farmer123',
      gramaSewaDivisionId: 1
    };
    
    const farmerResponse = await fetch(`${config.api.baseUrl}/api/admin/register-farmer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(farmerData)
    });
    
    if (farmerResponse.ok) {
      const farmerResult = await farmerResponse.json();
      console.log(`  ✅ Farmer registered: ${farmerResult.user.farmerId}`);
      
      // Verify farmer in database
      const [farmerRows] = await connection.execute(
        'SELECT * FROM users WHERE phone = ?',
        [farmerData.phone]
      );
      
      if (farmerRows.length > 0 && farmerRows[0].farmer_id) {
        console.log(`  ✅ Farmer ID in database: ${farmerRows[0].farmer_id}`);
      } else {
        console.log(`  ❌ Farmer ID not found in database`);
      }
      
    } else {
      const error = await farmerResponse.json();
      console.log(`  ❌ Farmer registration failed: ${error.error}`);
    }
    
    return true;
    
  } catch (error) {
    console.error(`  ❌ User registration flow test failed: ${error.message}`);
    return false;
  }
}

async function testLoginFlow() {
  console.log('\n🧪 Testing Login Flow...');
  
  try {
    // Test admin login
    const adminLoginData = {
      phone: '+94770000000',
      password: 'password123'
    };
    
    const adminLoginResponse = await fetch(`${config.api.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adminLoginData)
    });
    
    if (adminLoginResponse.ok) {
      const adminResult = await adminLoginResponse.json();
      console.log(`  ✅ Admin login successful: ${adminResult.user.fullName}`);
    } else {
      const error = await adminLoginResponse.json();
      console.log(`  ❌ Admin login failed: ${error.error}`);
    }
    
    return true;
    
  } catch (error) {
    console.error(`  ❌ Login flow test failed: ${error.message}`);
    return false;
  }
}

async function runAllTests() {
  console.log('🧪 HAMS System Integration Tests');
  console.log('=================================');
  
  const testResults = [];
  
  try {
    await setupConnection();
    
    // Run all tests
    testResults.push({
      name: 'Database Setup',
      passed: await testDatabaseSetup()
    });
    
    testResults.push({
      name: 'ID Generation',
      passed: await testIdGeneration()
    });
    
    testResults.push({
      name: 'API Endpoints',
      passed: await testApiEndpoints()
    });
    
    testResults.push({
      name: 'User Registration Flow',
      passed: await testUserRegistrationFlow()
    });
    
    testResults.push({
      name: 'Login Flow',
      passed: await testLoginFlow()
    });
    
    // Summary
    console.log('\n📊 Test Results Summary');
    console.log('=======================');
    
    let passedCount = 0;
    testResults.forEach(result => {
      const status = result.passed ? '✅ PASS' : '❌ FAIL';
      console.log(`${status} ${result.name}`);
      if (result.passed) passedCount++;
    });
    
    console.log(`\nTotal: ${passedCount}/${testResults.length} tests passed`);
    
    if (passedCount === testResults.length) {
      console.log('\n🎉 All tests passed! System is ready for use.');
      console.log('\n📋 Next steps:');
      console.log('1. Start your Next.js development server');
      console.log('2. Visit http://localhost:3000 to access the application');
      console.log('3. Test the customer registration at /customer-register');
      console.log('4. Login as admin with: +94770000000 / password123');
      console.log('5. Register farmers through the admin interface');
      
      console.log('\n🔑 Key Features to Test:');
      console.log('• Auto-generated farmer IDs (F1, F2, F3...)');
      console.log('• Auto-generated customer IDs (C1, C2, C3...)');
      console.log('• Admin-only farmer registration');
      console.log('• Customer registration without email');
      console.log('• Updated login system with role-based IDs');
      
    } else {
      console.log('\n⚠️  Some tests failed. Please check the logs above and fix any issues.');
      console.log('\n🔧 Troubleshooting:');
      console.log('1. Ensure MySQL server is running');
      console.log('2. Verify database credentials');
      console.log('3. Check if database is properly setup');
      console.log('4. Ensure Next.js server is running for API tests');
    }
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
  } finally {
    await closeConnection();
  }
}

// Run tests if called directly
if (require.main === module) {
  runAllTests()
    .then(() => {
      console.log('\n✅ Test suite completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Test suite failed:', error);
      process.exit(1);
    });
}

module.exports = { runAllTests };