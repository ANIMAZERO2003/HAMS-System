#!/usr/bin/env node

/**
 * HAMS Customer Registration Script (Direct Database)
 * Registers a new customer directly in the database
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hams_agricultural_system',
};

let connection;

// Convert phone number to proper format
function formatPhoneNumber(phone) {
  // Remove any spaces or dashes
  const cleanPhone = phone.replace(/[\s-]/g, '');
  
  // If it starts with 0, convert to +94 format
  if (cleanPhone.startsWith('0')) {
    return '+94' + cleanPhone.substring(1);
  }
  
  // If it already starts with +94, return as is
  if (cleanPhone.startsWith('+94')) {
    return cleanPhone;
  }
  
  // If it starts with 94, add +
  if (cleanPhone.startsWith('94')) {
    return '+' + cleanPhone;
  }
  
  return cleanPhone;
}

async function setupConnection() {
  connection = await mysql.createConnection(dbConfig);
  console.log('✅ Database connection established');
}

async function closeConnection() {
  if (connection) {
    await connection.end();
    console.log('🔌 Database connection closed');
  }
}

async function showExistingCustomers() {
  try {
    console.log('\n📊 Existing Customers:');
    
    const [customers] = await connection.execute(
      'SELECT id, full_name, phone, customer_id, role, created_at FROM users WHERE role = "customer" ORDER BY created_at DESC LIMIT 10'
    );
    
    if (customers.length === 0) {
      console.log('   No customers found');
      return;
    }
    
    customers.forEach((customer, index) => {
      console.log(`   ${index + 1}. ${customer.full_name} (${customer.phone}) - ID: ${customer.customer_id}`);
    });
    
  } catch (error) {
    console.error(`❌ Failed to fetch customers: ${error.message}`);
  }
}

async function registerCustomer(customerData) {
  const { fullName, phone, password } = customerData;
  
  try {
    console.log('\n💾 Registering customer directly in database...');
    
    // Format phone number
    const formattedPhone = formatPhoneNumber(phone);
    console.log(`📱 Formatted phone: ${formattedPhone}`);
    
    // Validate phone number format
    const phoneRegex = /^(\+94|0)[1-9][0-9]{8}$/;
    if (!phoneRegex.test(formattedPhone)) {
      throw new Error('Invalid Sri Lankan phone number format');
    }
    
    // Validate password
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    // Check if phone number is unique
    const [existingUsers] = await connection.execute(
      'SELECT id FROM users WHERE phone = ?',
      [formattedPhone]
    );
    
    if (existingUsers.length > 0) {
      throw new Error('Phone number is already registered');
    }
    
    // Get next customer ID
    const [counterResult] = await connection.execute(
      'SELECT current_counter FROM id_counters WHERE id_type = "customer"'
    );
    
    let nextCustomerId = 'C1';
    if (counterResult.length > 0) {
      const nextId = counterResult[0].current_counter + 1;
      nextCustomerId = `C${nextId}`;
      
      // Update counter
      await connection.execute(
        'UPDATE id_counters SET current_counter = current_counter + 1 WHERE id_type = "customer"'
      );
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Generate UUID for user ID
    const userId = randomUUID();
    
    // Insert customer
    const [result] = await connection.execute(
      `INSERT INTO users (
        id, full_name, phone, password_hash, role, customer_id,
        is_active, is_verified, phone_verified, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'customer', ?, TRUE, TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [userId, fullName, formattedPhone, hashedPassword, nextCustomerId]
    );
    
    if (result.affectedRows === 0) {
      throw new Error('Failed to insert customer');
    }
    
    console.log('✅ Customer registered successfully!');
    console.log('\n📋 Customer Details:');
    console.log(`   Full Name: ${fullName}`);
    console.log(`   Phone: ${formattedPhone}`);
    console.log(`   Customer ID: ${nextCustomerId}`);
    console.log(`   Role: customer`);
    console.log(`   User ID: ${userId}`);
    
    // Verify the insertion
    const [newCustomer] = await connection.execute(
      'SELECT id, full_name, phone, role, customer_id FROM users WHERE phone = ?',
      [formattedPhone]
    );
    
    if (newCustomer.length > 0) {
      console.log('\n✅ Verification: Customer created in database');
      console.log(`   ID: ${newCustomer[0].id}`);
      console.log(`   Name: ${newCustomer[0].full_name}`);
      console.log(`   Phone: ${newCustomer[0].phone}`);
      console.log(`   Customer ID: ${newCustomer[0].customer_id}`);
    }
    
    return {
      id: userId,
      fullName,
      phone: formattedPhone,
      role: 'customer',
      customerId: nextCustomerId
    };
    
  } catch (error) {
    console.error(`❌ Registration failed: ${error.message}`);
    return null;
  }
}

async function runRegistration() {
  console.log('👥 HAMS Customer Registration Tool');
  console.log('===================================');
  
  const args = process.argv.slice(2);
  
  if (args.length < 3) {
    console.log('❌ Missing required arguments');
    console.log('Usage: node register_customer_simple.js "Full Name" "Phone" "Password"');
    console.log('Example: node register_customer_simple.js "John Doe" "0761234567" "password123"');
    process.exit(1);
  }
  
  const customerData = {
    fullName: args[0],
    phone: args[1],
    password: args[2]
  };
  
  try {
    await setupConnection();
    
    // Show existing customers
    await showExistingCustomers();
    
    // Register new customer
    const result = await registerCustomer(customerData);
    
    if (result) {
      console.log('\n🎉 Customer registration completed successfully!');
      console.log('\n📋 Login Credentials:');
      console.log(`   Full Name: ${result.fullName}`);
      console.log(`   Phone: ${result.phone}`);
      console.log(`   Password: ${args[2]}`);
      console.log(`   Customer ID: ${result.customerId}`);
      
      console.log('\n🚀 Next Steps:');
      console.log('1. Login at http://localhost:3000 with the phone and password above');
      console.log('2. Access customer dashboard at /customer');
      console.log('3. Explore marketplace features');
      
    } else {
      console.log('\n❌ Customer registration failed');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n❌ Script failed:', error.message);
    process.exit(1);
  } finally {
    await closeConnection();
  }
}

// Run if called directly
if (require.main === module) {
  runRegistration()
    .then(() => {
      console.log('\n✅ Script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = { registerCustomer, formatPhoneNumber };