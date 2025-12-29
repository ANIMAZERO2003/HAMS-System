const { query } = require('./lib/database.ts');

async function setupFarmerPaymentsTable() {
  try {
    const sql = `
      CREATE TABLE IF NOT EXISTS farmer_payments (
        id VARCHAR(36) PRIMARY KEY,
        farmer_id VARCHAR(36) NOT NULL,
        sale_id VARCHAR(36) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        payment_date DATETIME NOT NULL,
        status VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (farmer_id) REFERENCES users(id),
        FOREIGN KEY (sale_id) REFERENCES sales_transactions(id)
      )
    `;
    await query(sql);
    console.log('farmer_payments table created or already exists.');
  } catch (error) {
    console.error('Error creating farmer_payments table:', error);
  }
}

setupFarmerPaymentsTable();
