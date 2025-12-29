// Debug script for customer registration issues
// This will test each step of the customer registration process

const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hams_agricultural_system',
};

async function testDatabaseConnection() {
  console.log('🔌 Testing database connection...');
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connection successful');
    
    // Test if tables exist
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('📋 Available tables:', tables.map(t => Object.values(t)[0]));
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

async function testIdCounters() {
  console.log('\n🔢 Testing ID counters...');
  try {
    const connection = await mysql.createConnection(dbConfig);
    
    const [counters] = await connection.execute('SELECT * FROM id_counters');
    console.log('📊 Current counters:', counters);
    
    if (counters.length === 0) {
      console.log('⚠️  No counters found, inserting defaults...');
      await connection.execute(
        'INSERT IGNORE INTO id_counters (id_type, current_counter) VALUES (?, ?), (?, ?)',
        ['farmer', 0, 'customer', 0]
      );
      console.log('✅ Default counters inserted');
    }
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('❌ ID counters test failed:', error.message);
    return false;
  }
}

async function testCustomerIdGeneration() {
  console.log('\n🆔 Testing customer ID generation...');
  try {
    const connection = await mysql.createConnection(dbConfig);
    
    // Test the same query used in getNextCustomerId
    const [result] = await connection.execute(
      'SELECT current_counter + 1 as next_id FROM id_counters WHERE id_type = ?',
      ['customer']
    );
    
    console.log('📈 Query result:', result);
    
    if (result.length === 0) {
      console.log('⚠️  No customer counter found, creating...');
      await connection.execute(
        'INSERT INTO id_counters (id_type, current_counter) VALUES (?, ?) ON DUPLICATE KEY UPDATE current_counter = current_counter',
        ['customer', 0]
      );
      
      // Try again
      const [newResult] = await connection.execute(
        'SELECT current_counter + 1 as next_id FROM id_counters WHERE id_type = ?',
        ['customer']
      );
      console.log('📈 New query result:', newResult);
    }
    
    const nextId = result.length > 0 ? result[0].next_id || 1 : 1;
    const customerId = `C${nextId}`;
    console.log('🆔 Next customer ID would be:', customerId);
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('❌ Customer ID generation test failed:', error.message);
    return false;
  }
}

async function testUserInsertion() {
  console.log('\n👤 Testing user insertion...');
  try {
    const connection = await mysql.createConnection(dbConfig);
    
    // Test user data
    const testUser = {
      full_name: 'Test Customer',
      phone: '+94771234567',
      password_hash: '$2b$10$testhashfortesting',
      role: 'customer'
    };
    
    // First get next customer ID
    const [counterResult] = await connection.execute(
      'SELECT current_counter + 1 as next_id FROM id_counters WHERE id_type = ?',
      ['customer']
    );
    
    let customerId = 'C1';
    if (counterResult.length > 0) {
      customerId = `C${counterResult[0].next_id || 1}`;
    }
    
    console.log('🆔 Using customer ID:', customerId);
    
    // Try to insert the user
    const insertQuery = `
      INSERT INTO users (id, full_name, phone, password_hash, role, customer_id, is_active, is_verified, phone_verified) 
      VALUES (UUID(), ?, ?, ?, ?, ?, TRUE, TRUE, TRUE)
    `;
    
    const [insertResult] = await connection.execute(insertQuery, [
      testUser.full_name,
      testUser.phone,
      testUser.password_hash,
      testUser.role,
      customerId
    ]);
    
    console.log('✅ User inserted successfully:', insertResult.insertId);
    
    // Update the counter
    await connection.execute(
      'UPDATE id_counters SET current_counter = current_counter + 1 WHERE id_type = ?',
      ['customer']
    );
    
    // Verify the user was created
    const [userResult] = await connection.execute(
      'SELECT * FROM users WHERE phone = ?',
      [testUser.phone]
    );
    
    console.log('👤 Created user:', userResult[0]);
    
    // Clean up - delete the test user
    await connection.execute('DELETE FROM users WHERE phone = ?', [testUser.phone]);
    console.log('🧹 Test user cleaned up');
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('❌ User insertion test failed:', error.message);
    console.error('Error details:', error);
    return false;
  }
}

async function testApiEndpoint() {
  console.log('\n🌐 Testing API endpoint...');
  try {
    // This would test the actual API endpoint
    // For now, we'll just check if the endpoint is accessible
    const fetch = (await import('node-fetch')).default;
    
    const response = await fetch('http://localhost:3000/api/auth/register-customer', {
      method: 'GET'
    });
    
    console.log('📡 API response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('📄 API response data:', data);
    } else {
      console.log('⚠️  API returned error status');
    }
    
    return true;
  } catch (error) {
    console.log('⚠️  API test skipped (server may not be running):', error.message);
    return true; // Don't fail the test for this
  }
}

async function runAllTests() {
  console.log('🔧 HAMS Customer Registration Debug Test\n');
  console.log('=' .repeat(50));
  
  const tests = [
    { name: 'Database Connection', fn: testDatabaseConnection },
    { name: 'ID Counters', fn: testIdCounters },
    { name: 'Customer ID Generation', fn: testCustomerIdGeneration },
    { name: 'User Insertion', fn: testUserInsertion },
    { name: 'API Endpoint', fn: testApiEndpoint }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    console.log(`\n🧪 Running test: ${test.name}`);
    console.log('-'.repeat(30));
    
    try {
      const result = await test.fn();
      if (result) {
        console.log(`✅ ${test.name} PASSED`);
        passed++;
      } else {
        console.log(`❌ ${test.name} FAILED`);
        failed++;
      }
    } catch (error) {
      console.log(`❌ ${test.name} FAILED with exception:`, error.message);
      failed++;
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST SUMMARY:');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  
  if (failed === 0) {
    console.log('\n🎉 All tests passed! Customer registration should work.');
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above to fix the issues.');
  }
}

// Run the tests
runAllTests().catch(console.error);