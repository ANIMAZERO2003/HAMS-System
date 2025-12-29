const mysql = require('mysql2/promise');

async function createEquipmentTable() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'hams_agricultural_system'
    });

    console.log('Connected to database');

    // Create equipment table
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS equipment (
        id VARCHAR(36) PRIMARY KEY,
        farmer_id VARCHAR(36) NOT NULL,
        equipment_name VARCHAR(200) NOT NULL,
        equipment_type ENUM('tractor', 'irrigation', 'harvesting', 'spraying', 'tillage', 'transport', 'processing', 'storage', 'other') NOT NULL,
        brand VARCHAR(100),
        model VARCHAR(100),
        year_manufactured YEAR,
        purchase_date DATE,
        purchase_value_lkr DECIMAL(15,2),
        current_value_lkr DECIMAL(15,2),
        condition_status ENUM('excellent', 'good', 'fair', 'poor', 'damaged') DEFAULT 'good',
        location VARCHAR(200),
        serial_number VARCHAR(100),
        warranty_expiry DATE,
        maintenance_schedule JSON,
        last_maintenance_date DATE,
        next_maintenance_date DATE,
        fuel_type ENUM('diesel', 'petrol', 'electric', 'solar', 'manual', 'other'),
        power_rating VARCHAR(50),
        capacity VARCHAR(50),
        operating_hours INT DEFAULT 0,
        insurance_details JSON,
        status ENUM('active', 'maintenance', 'repair', 'retired', 'sold') DEFAULT 'active',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;

    await connection.execute(createTableSQL);
    console.log('✓ Equipment table created successfully');

    // Add indexes
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_equipment_farmer_id ON equipment(farmer_id)',
      'CREATE INDEX IF NOT EXISTS idx_equipment_type ON equipment(equipment_type)',
      'CREATE INDEX IF NOT EXISTS idx_equipment_condition ON equipment(condition_status)',
      'CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status)',
      'CREATE INDEX IF NOT EXISTS idx_equipment_purchase_date ON equipment(purchase_date)'
    ];

    for (const indexSQL of indexes) {
      await connection.execute(indexSQL);
    }
    
    console.log('✓ Equipment indexes created successfully');
    console.log('Equipment table setup completed!');

  } catch (error) {
    console.error('Error creating equipment table:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createEquipmentTable();