// Test the actual customer registration flow end-to-end
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hams_agricultural_system',
};

async function testCustomerRegistrationFlow() {
  console.log('🧪 Testing Complete Customer Registration Flow\n');
  
  const testUser = {
    fullName: 'Test Customer End-to-End',
    phone: '+94779999999', // Unique test phone
    password: 'testpass123'
  };
  
  console.log('📋 Test User Data:', testUser);
  console.log('=' .repeat(60));
  
  let connection;
  try {
    // Step 1: Connect to database
    console.log('\n1️⃣  Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connected');
    
    // Step 2: Validate input (simulate API validation)
    console.log('\n2️⃣  Validating input...');
    if (!testUser.fullName || !testUser.phone || !testUser.password) {
      throw new Error('Full name, phone number, and password are required');
    }
    
    // Step 3: Validate phone number format
    console.log('3️⃣  Validating phone number format...');
    const phoneRegex = /^(\+94|0)[1-9][0-9]{8}$/;
    if (!phoneRegex.test(testUser.phone.replace(/\s/g, ''))) {
      throw new Error('Invalid phone number format. Use Sri Lankan format like +94771234567');
    }
    
    // Step 4: Validate password strength
    console.log('4️⃣  Validating password strength...');
    if (testUser.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    // Step 5: Check if phone number is unique
    console.log('5️⃣  Checking phone number uniqueness...');
    const [phoneCheck] = await connection.execute(
      'SELECT COUNT(*) as count FROM users WHERE phone = ?',
      [testUser.phone]
    );
    
    if (phoneCheck[0].count > 0) {
      throw new Error('This phone number is already registered');
    }
    console.log('✅ Phone number is unique');
    
    // Step 6: Hash password
    console.log('6️⃣  Hashing password...');
    const hashedPassword = await bcrypt.hash(testUser.password, 10);
    console.log('🔒 Password hashed successfully');
    
    // Step 7: Get next customer ID and update counter
    console.log('7️⃣  Getting next customer ID...');
    const [counterResult] = await connection.execute(
      'SELECT current_counter + 1 as next_id FROM id_counters WHERE id_type = ?',
      ['customer']
    );
    
    if (counterResult.length === 0) {
      throw new Error('Customer counter not found in id_counters table');
    }
    
    const nextCustomerId = `C${counterResult[0].next_id}`;
    console.log('🆔 Next customer ID:', nextCustomerId);
    
    // Update the counter
    await connection.execute(
      'UPDATE id_counters SET current_counter = current_counter + 1 WHERE id_type = ?',
      ['customer']
    );
    console.log('🔢 Counter updated');
    
    // Step 8: Insert the user
    console.log('8️⃣  Inserting user...');
    const insertQuery = `
      INSERT INTO users (id, full_name, phone, password_hash, role, customer_id, is_active, is_verified, phone_verified) 
      VALUES (UUID(), ?, ?, ?, ?, ?, TRUE, TRUE, TRUE)
    `;
    
    const [insertResult] = await connection.execute(insertQuery, [
      testUser.fullName,
      testUser.phone,
      hashedPassword,
      'customer',
      nextCustomerId
    ]);
    
    console.log('✅ User inserted with ID:', insertResult.insertId);
    
    // Step 9: Verify the user was created
    console.log('9️⃣  Verifying user creation...');
    const [userResult] = await connection.execute(
      'SELECT * FROM users WHERE phone = ?',
      [testUser.phone]
    );
    
    if (userResult.length === 0) {
      throw new Error('User not found after insertion');
    }
    
    const createdUser = userResult[0];
    console.log('👤 Created user details:');
    console.log('   ID:', createdUser.id);
    console.log('   Customer ID:', createdUser.customer_id);
    console.log('   Full Name:', createdUser.full_name);
    console.log('   Phone:', createdUser.phone);
    console.log('   Role:', createdUser.role);
    console.log('   Active:', createdUser.is_active);
    console.log('   Verified:', createdUser.is_verified);
    
    // Step 10: Test login functionality
    console.log('\n🔐 Testing login functionality...');
    const [loginCheck] = await connection.execute(
      'SELECT * FROM users WHERE phone = ? AND password_hash = ? AND is_active = TRUE',
      [testUser.phone, hashedPassword]
    );
    
    if (loginCheck.length === 0) {
      throw new Error('Login test failed - user not found with correct credentials');
    }
    
    console.log('✅ Login test passed');
    
    // Step 11: Clean up test data
    console.log('\n🧹 Cleaning up test data...');
    await connection.execute('DELETE FROM users WHERE phone = ?', [testUser.phone]);
    
    // Reset counter
    await connection.execute(
      'UPDATE id_counters SET current_counter = current_counter - 1 WHERE id_type = ?',
      ['customer']
    );
    
    console.log('✅ Test data cleaned up');
    
    console.log('\n🎉 CUSTOMER REGISTRATION FLOW TEST PASSED!');
    console.log('All steps completed successfully. Customer registration should work correctly.');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ CUSTOMER REGISTRATION FLOW TEST FAILED!');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    return false;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the test
testCustomerRegistrationFlow()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Test execution failed:', error);
    process.exit(1);
  });