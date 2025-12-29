#!/usr/bin/env node

/**
 * HAMS Customer Registration Script
 * Registers a new customer with specified details
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fetch = require('node-fetch');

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

async function registerCustomerViaAPI(customerData) {
  const { fullName, phone, password } = customerData;
  
  try {
    console.log('\n🌐 Registering customer via API...');
    
    const response = await fetch('http://localhost:3000/api/auth/register-customer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName,
        phone,
        password
      })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Customer registered successfully via API!');
      console.log('\n📋 Customer Details:');
      console.log(`   Full Name: ${result.user.fullName}`);
      console.log(`   Phone: ${result.user.phone}`);
      console.log(`   Customer ID: ${result.user.customerId}`);
      console.log(`   Role: ${result.user.role}`);
      console.log(`   Created: ${result.user.createdAt}`);
      
      return result.user;
    } else {
      console.log(`❌ API registration failed: ${result.error}`);
      return null;
    }
    
  } catch (error) {
    console.error(`❌ API registration error: ${error.message}`);
    return null;
  }
}

async function registerCustomerDirect(customerData) {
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
    const userId = require('crypto').randomUUID();
    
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
    console.error(`❌ Direct registration failed: ${error.message}`);
    return null;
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

async function registerCustomer(customerData, useAPI = true) {
  console.log('👥 HAMS Customer Registration Tool');
  console.log('===================================');
  
  try {
    await setupConnection();
    
    // Show existing customers
    await showExistingCustomers();
    
    let result;
    
    if (useAPI) {
      // Try API registration first
      result = await registerCustomerViaAPI(customerData);
      
      if (!result) {
        console.log('\n⚠️  API registration failed, trying direct database registration...');
        result = await registerCustomerDirect(customerData);
      }
    } else {
      // Use direct database registration
      result = await registerCustomerDirect(customerData);
    }
    
    if (result) {
      console.log('\n🎉 Customer registration completed successfully!');
      console.log('\n📋 Next Steps:');
      console.log('1. Login with the customer credentials at http://localhost:3000');
      console.log('2. Navigate to /customer to access the customer dashboard');
      console.log('3. Explore marketplace features and place orders');
      
      console.log('\n🔑 Login Credentials:');
      console.log(`   Phone: ${result.phone}`);
      console.log(`   Password: [provided password]`);
      console.log(`   Customer ID: ${result.customerId}`);
      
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

// Usage instructions
function showUsage() {
  console.log('👥 HAMS Customer Registration Tool');
  console.log('===================================');
  console.log('\nUsage:');
  console.log('  node register_customer.js [full_name] [phone] [password] [api|direct]');
  console.log('\nExamples:');
  console.log('  node register_customer.js "John Doe" "0761234567" "password123" api');
  console.log('  node register_customer.js "Jane Smith" "+94771234567" "securePass456" direct');
  console.log('\nArguments:');
  console.log('  full_name  - Customer full name');
  console.log('  phone      - Phone number (Sri Lankan format: 07... or +94...)');
  console.log('  password   - Password (minimum 6 characters)');
  console.log('  method     - Registration method: "api" or "direct" (optional, defaults to api)');
  console.log('\nNotes:');
  console.log('• Phone number will be automatically formatted to +94 format');
  console.log('• Customer ID will be auto-generated (C1, C2, C3, etc.)');
  console.log('• API method tries the web API first, falls back to direct database');
  console.log('• Direct method creates customer directly in database');
}

// Run if called directly
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    showUsage();
    process.exit(0);
  }
  
  if (args.length < 3) {
    console.log('❌ Missing required arguments');
    showUsage();
    process.exit(1);
  }
  
  const customerData = {
    fullName: args[0],
    phone: args[1],
    password: args[2]
  };
  
  const method = args[3]?.toLowerCase() || 'api';
  const useAPI = method === 'api';
  
  console.log(`📝 Using ${useAPI ? 'API' : 'direct database'} registration method`);
  
  registerCustomer(customerData, useAPI)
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