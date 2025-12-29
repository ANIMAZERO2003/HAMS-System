// Test the actual customer registration API endpoint directly
const { createUser, isPhoneUnique, validatePhoneNumber, hashPassword, getNextCustomerId } = require('./lib/database');

async function testCustomerRegistrationAPI() {
  console.log('🔧 Testing Customer Registration API Logic\n');
  
  const testData = {
    fullName: 'John Doe Test',
    phone: '+94771234568', // Using a different phone to avoid conflicts
    password: 'testpass123'
  };
  
  console.log('📋 Test Data:', testData);
  console.log('=' .repeat(50));
  
  try {
    // Step 1: Validate input
    console.log('\n1️⃣  Validating input...');
    if (!testData.fullName || !testData.phone || !testData.password) {
      throw new Error('Full name, phone number, and password are required');
    }
    
    // Step 2: Validate phone number format
    console.log('2️⃣  Validating phone number format...');
    if (!validatePhoneNumber(testData.phone)) {
      throw new Error('Invalid phone number format. Use Sri Lankan format like +94771234567');
    }
    
    // Step 3: Validate password strength
    console.log('3️⃣  Validating password strength...');
    if (testData.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    // Step 4: Check if phone number is unique
    console.log('4️⃣  Checking phone number uniqueness...');
    const phoneUnique = await isPhoneUnique(testData.phone);
    console.log('📱 Phone unique:', phoneUnique);
    if (!phoneUnique) {
      throw new Error('This phone number is already registered');
    }
    
    // Step 5: Hash password
    console.log('5️⃣  Hashing password...');
    const hashedPassword = await hashPassword(testData.password);
    console.log('🔒 Password hashed:', hashedPassword.substring(0, 20) + '...');
    
    // Step 6: Get next customer ID
    console.log('6️⃣  Getting next customer ID...');
    const nextCustomerId = await getNextCustomerId();
    console.log('🆔 Next customer ID:', nextCustomerId);
    
    // Step 7: Create user
    console.log('7️⃣  Creating user...');
    const newUser = await createUser({
      full_name: testData.fullName,
      phone: testData.phone,
      password_hash: hashedPassword,
      role: 'customer'
    });
    
    console.log('👤 User creation result:', newUser);
    
    if (!newUser) {
      console.log('❌ User creation returned null - this is the issue!');
      
      // Let's debug what might be going wrong
      console.log('\n🔍 Debugging user creation...');
      
      // Test the individual components
      console.log('Testing getNextCustomerId directly...');
      const debugCustomerId = await getNextCustomerId();
      console.log('Debug customer ID result:', debugCustomerId);
      
      // Test counter update
      console.log('Testing counter update...');
      const { query } = require('./lib/database');
      const updateResult = await query(
        'UPDATE id_counters SET current_counter = current_counter + 1 WHERE id_type = "customer"'
      );
      console.log('Counter update result:', updateResult);
      
      // Test final user fetch
      console.log('Testing user fetch by phone...');
      const userCheck = await query(
        'SELECT * FROM users WHERE phone = ?',
        [testData.phone]
      );
      console.log('User fetch result:', userCheck);
      
      return false;
    }
    
    // Step 8: Get customer ID with fallback
    console.log('8️⃣  Getting customer ID...');
    const customerId = newUser.customer_id || 'C0';
    
    console.log('\n✅ REGISTRATION SUCCESSFUL!');
    console.log('User ID:', newUser.id);
    console.log('Customer ID:', customerId);
    console.log('Full Name:', newUser.full_name);
    console.log('Phone:', newUser.phone);
    console.log('Role:', newUser.role);
    
    // Clean up test user
    console.log('\n🧹 Cleaning up test user...');
    const { query } = require('./lib/database');
    await query('DELETE FROM users WHERE phone = ?', [testData.phone]);
    console.log('✅ Test user cleaned up');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ REGISTRATION FAILED!');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Run the test
testCustomerRegistrationAPI()
  .then(success => {
    if (success) {
      console.log('\n🎉 API logic test PASSED');
    } else {
      console.log('\n⚠️  API logic test FAILED - found the issue!');
    }
  })
  .catch(console.error);