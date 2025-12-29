// Test script for farmer registration fixes
import { testConnection, createUser, getUserByPhone } from './lib/database.js';

async function testFarmerRegistration() {
  console.log('Testing farmer registration fixes...\n');

  // Test database connection
  console.log('1. Testing database connection...');
  const isConnected = await testConnection();
  console.log('Database connected:', isConnected);
  
  if (!isConnected) {
    console.log('❌ Database connection failed. Please check database configuration.');
    return;
  }

  // Test user creation
  console.log('\n2. Testing farmer user creation...');
  const testPhone = '+94771234567';
  
  try {
    // First, try to create a farmer user
    const newUser = await createUser({
      full_name: 'Test Farmer',
      phone: testPhone,
      password_hash: '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password123'
      role: 'farmer',
      grama_sewa_division_id: 1
    });

    if (newUser) {
      console.log('✅ User created successfully!');
      console.log('User details:', {
        id: newUser.id,
        full_name: newUser.full_name,
        phone: newUser.phone,
        role: newUser.role,
        farmer_id: newUser.farmer_id,
        grama_sewa_division_id: newUser.grama_sewa_division_id
      });

      // Verify the farmer_id is not null
      if (newUser.farmer_id) {
        console.log('✅ Farmer ID generated successfully:', newUser.farmer_id);
      } else {
        console.log('❌ Farmer ID is null');
      }
    } else {
      console.log('❌ User creation failed');
    }
  } catch (error) {
    console.log('❌ Error during user creation:', error.message);
  }

  console.log('\n3. Testing retrieval...');
  try {
    const retrievedUser = await getUserByPhone(testPhone);
    if (retrievedUser) {
      console.log('✅ User retrieved successfully!');
      console.log('Retrieved farmer_id:', retrievedUser.farmer_id);
    } else {
      console.log('❌ User not found');
    }
  } catch (error) {
    console.log('❌ Error during user retrieval:', error.message);
  }

  console.log('\n✅ Test completed!');
}

testFarmerRegistration().catch(console.error);