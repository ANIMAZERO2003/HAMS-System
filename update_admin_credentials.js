#!/usr/bin/env node

/**
 * HAMS Admin Credentials Update Script
 * Updates the default admin account with new credentials
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hams_agricultural_system',
};

let connection;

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

async function updateAdminCredentials(newCredentials) {
  const { phone, password, fullName } = newCredentials;
  
  try {
    console.log('\n🔐 Updating Admin Credentials...');
    
    // Validate input
    if (!phone || !password || !fullName) {
      throw new Error('Phone, password, and full name are required');
    }
    
    // Validate phone number format (Sri Lankan)
    const phoneRegex = /^(\+94|0)[1-9][0-9]{8}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      throw new Error('Invalid Sri Lankan phone number format');
    }
    
    // Validate password strength
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      throw new Error('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Check if admin account exists
    const [existingAdmins] = await connection.execute(
      'SELECT id, phone, full_name FROM users WHERE role = "admin"'
    );
    
    if (existingAdmins.length === 0) {
      throw new Error('No admin account found in the system');
    }
    
    const admin = existingAdmins[0];
    console.log(`📋 Found existing admin: ${admin.full_name} (${admin.phone})`);
    
    // Check if the new phone number is already taken by another user
    if (phone !== admin.phone) {
      const [phoneCheck] = await connection.execute(
        'SELECT id FROM users WHERE phone = ? AND id != ?',
        [phone, admin.id]
      );
      
      if (phoneCheck.length > 0) {
        throw new Error('Phone number is already in use by another account');
      }
    }
    
    // Update admin credentials
    const [result] = await connection.execute(
      `UPDATE users 
       SET phone = ?, password_hash = ?, full_name = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [phone, hashedPassword, fullName, admin.id]
    );
    
    if (result.affectedRows === 0) {
      throw new Error('Failed to update admin credentials');
    }
    
    console.log('✅ Admin credentials updated successfully!');
    console.log('\n📋 New Admin Details:');
    console.log(`   Full Name: ${fullName}`);
    console.log(`   Phone: ${phone}`);
    console.log(`   Password: ${password}`);
    console.log(`   Role: admin`);
    
    // Verify the update
    const [updatedAdmin] = await connection.execute(
      'SELECT id, full_name, phone, role FROM users WHERE id = ?',
      [admin.id]
    );
    
    if (updatedAdmin.length > 0) {
      console.log('\n✅ Verification: Admin account updated in database');
      console.log(`   ID: ${updatedAdmin[0].id}`);
      console.log(`   Name: ${updatedAdmin[0].full_name}`);
      console.log(`   Phone: ${updatedAdmin[0].phone}`);
    }
    
    return true;
    
  } catch (error) {
    console.error(`❌ Failed to update admin credentials: ${error.message}`);
    return false;
  }
}

async function showCurrentAdmin() {
  try {
    console.log('\n📊 Current Admin Account:');
    
    const [admins] = await connection.execute(
      'SELECT id, full_name, phone, role, created_at, last_login_at FROM users WHERE role = "admin"'
    );
    
    if (admins.length === 0) {
      console.log('   No admin account found');
      return null;
    }
    
    const admin = admins[0];
    console.log(`   ID: ${admin.id}`);
    console.log(`   Name: ${admin.full_name}`);
    console.log(`   Phone: ${admin.phone}`);
    console.log(`   Role: ${admin.role}`);
    console.log(`   Created: ${admin.created_at}`);
    console.log(`   Last Login: ${admin.last_login_at || 'Never'}`);
    
    return admin;
    
  } catch (error) {
    console.error(`❌ Failed to fetch admin info: ${error.message}`);
    return null;
  }
}

async function runCredentialUpdate() {
  console.log('🔐 HAMS Admin Credentials Update Tool');
  console.log('=====================================');
  
  const args = process.argv.slice(2);
  
  try {
    await setupConnection();
    
    // Show current admin info
    await showCurrentAdmin();
    
    // Parse command line arguments or prompt user
    let newCredentials = {};
    
    if (args.length >= 3) {
      // Use command line arguments
      newCredentials = {
        fullName: args[0],
        phone: args[1],
        password: args[2]
      };
      console.log('\n📝 Using command line arguments');
    } else {
      // Interactive mode
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      console.log('\n📝 Interactive Mode - Enter new admin credentials:');
      
      newCredentials.fullName = await new Promise(resolve => {
        rl.question('Enter full name: ', resolve);
      });
      
      newCredentials.phone = await new Promise(resolve => {
        rl.question('Enter phone number (+94... format): ', resolve);
      });
      
      newCredentials.password = await new Promise(resolve => {
        rl.question('Enter new password (min 6 chars, with upper/lower/number): ', resolve);
      });
      
      rl.close();
    }
    
    // Update credentials
    const success = await updateAdminCredentials(newCredentials);
    
    if (success) {
      console.log('\n🎉 Admin credentials updated successfully!');
      console.log('\n📋 Next Steps:');
      console.log('1. Login with your new credentials at http://localhost:3000');
      console.log('2. Change the password again through the admin interface for added security');
      console.log('3. Test all admin functions to ensure everything works');
      
      console.log('\n🔐 Security Recommendations:');
      console.log('• Use a strong, unique password');
      console.log('• Consider enabling two-factor authentication');
      console.log('• Regularly update passwords');
      console.log('• Keep your login credentials secure');
      
    } else {
      console.log('\n❌ Failed to update admin credentials');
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
  console.log('🔐 HAMS Admin Credentials Update Tool');
  console.log('=====================================');
  console.log('\nUsage:');
  console.log('  node update_admin_credentials.js [full_name] [phone] [password]');
  console.log('\nExamples:');
  console.log('  node update_admin_credentials.js');
  console.log('  node update_admin_credentials.js "Admin User" "+94770000001" "SecurePass123"');
  console.log('\nArguments:');
  console.log('  full_name  - Admin full name (required if using CLI mode)');
  console.log('  phone      - Phone number in +94 format (required if using CLI mode)');
  console.log('  password   - New password (required if using CLI mode)');
  console.log('\nNotes:');
  console.log('• If no arguments provided, interactive mode will be used');
  console.log('• Password must be at least 6 characters');
  console.log('• Password must contain uppercase, lowercase, and number');
  console.log('• Phone number must be in Sri Lankan format (+94 or 0)');
  console.log('\nThis will update the existing default admin account.');
}

// Run if called directly
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    showUsage();
    process.exit(0);
  }
  
  runCredentialUpdate()
    .then(() => {
      console.log('\n✅ Script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = { updateAdminCredentials, showCurrentAdmin };