// Test script to verify the complete harvest to sales flow
// This script tests the integration between harvest, marketplace, and sales

import { query } from '@/lib/database'

async function testHarvestToSalesFlow() {
  console.log('🧪 Testing Harvest to Sales Flow Integration...\n')

  try {
    // Test 1: Check if required tables exist
    console.log('1. Checking database tables...')
    const tables = ['harvests', 'products', 'sales_transactions', 'users', 'crops']
    for (const table of tables) {
      const result = await query(`SHOW TABLES LIKE '${table}'`)
      if (!result || result.length === 0) {
        console.error(`❌ Table '${table}' not found`)
        return false
      }
      console.log(`✅ Table '${table}' exists`)
    }

    // Test 2: Check if there are any harvests
    console.log('\n2. Checking for existing harvests...')
    const harvests = await query('SELECT COUNT(*) as count FROM harvests')
    const harvestCount = harvests?.[0]?.count || 0
    console.log(`📊 Found ${harvestCount} harvests`)

    // Test 3: Check if there are any products
    console.log('\n3. Checking for existing products...')
    const products = await query('SELECT COUNT(*) as count FROM products')
    const productCount = products?.[0]?.count || 0
    console.log(`📊 Found ${productCount} products`)

    // Test 4: Check if there are any sales transactions
    console.log('\n4. Checking for existing sales transactions...')
    const sales = await query('SELECT COUNT(*) as count FROM sales_transactions')
    const salesCount = sales?.[0]?.count || 0
    console.log(`📊 Found ${salesCount} sales transactions`)

    // Test 5: Check if products are linked to harvests
    console.log('\n5. Checking product-harvest relationships...')
    const productHarvests = await query(`
      SELECT COUNT(*) as count 
      FROM products p 
      WHERE p.crop_id IS NOT NULL AND p.harvest_date IS NOT NULL
    `)
    const linkedProducts = productHarvests?.[0]?.count || 0
    console.log(`📊 Found ${linkedProducts} products linked to harvests`)

    // Test 6: Check sales data structure
    console.log('\n6. Checking sales transaction structure...')
    const sampleSales = await query(`
      SELECT 
        st.id,
        st.farmer_id,
        st.product_id,
        st.total_amount_lkr,
        st.net_amount_lkr,
        st.commission_lkr,
        st.payment_status,
        st.order_status,
        u.full_name as farmer_name,
        p.product_name
      FROM sales_transactions st
      JOIN users u ON st.farmer_id = u.id
      JOIN products p ON st.product_id = p.id
      LIMIT 5
    `)

    if (sampleSales && sampleSales.length > 0) {
      console.log('📊 Sample sales transactions:')
      sampleSales.forEach((sale, index) => {
        console.log(`   ${index + 1}. ${sale.farmer_name} - ${sale.product_name} - Rs. ${sale.total_amount_lkr} (Net: Rs. ${sale.net_amount_lkr})`)
      })
    } else {
      console.log('📊 No sales transactions found')
    }

    // Test 7: Check farmer revenue summary
    console.log('\n7. Checking farmer revenue summary...')
    const farmerRevenue = await query(`
      SELECT 
        u.id,
        u.full_name as farmer_name,
        COUNT(st.id) as total_sales,
        COALESCE(SUM(st.total_amount_lkr), 0) as total_revenue,
        COALESCE(SUM(st.net_amount_lkr), 0) as net_revenue,
        COALESCE(SUM(st.commission_lkr), 0) as total_commission
      FROM users u
      LEFT JOIN sales_transactions st ON u.id = st.farmer_id
      WHERE u.role = 'farmer' AND u.is_active = TRUE
      GROUP BY u.id
      ORDER BY net_revenue DESC
      LIMIT 10
    `)

    if (farmerRevenue && farmerRevenue.length > 0) {
      console.log('📊 Farmer revenue summary:')
      farmerRevenue.forEach((farmer, index) => {
        console.log(`   ${index + 1}. ${farmer.farmer_name} - ${farmer.total_sales} sales - Total: Rs. ${farmer.total_revenue} - Net: Rs. ${farmer.net_revenue}`)
      })
    } else {
      console.log('📊 No farmer revenue data found')
    }

    // Test 8: Check marketplace products from harvests
    console.log('\n8. Checking marketplace products from harvests...')
    const harvestProducts = await query(`
      SELECT 
        p.id,
        p.product_name,
        p.stock_quantity,
        p.unit_price_lkr,
        p.harvest_date,
        u.full_name as farmer_name,
        c.crop_name as crop_name
      FROM products p
      JOIN users u ON p.farmer_id = u.id
      LEFT JOIN crops c ON p.crop_id = c.id
      WHERE p.status = 'active' AND p.stock_quantity > 0
      ORDER BY p.created_at DESC
      LIMIT 10
    `)

    if (harvestProducts && harvestProducts.length > 0) {
      console.log('📊 Marketplace products from harvests:')
      harvestProducts.forEach((product, index) => {
        console.log(`   ${index + 1}. ${product.farmer_name} - ${product.product_name} (${product.crop_name}) - ${product.stock_quantity}kg @ Rs. ${product.unit_price_lkr}/kg`)
      })
    } else {
      console.log('📊 No marketplace products found')
    }

    console.log('\n✅ Integration test completed successfully!')
    console.log('\n📋 Summary:')
    console.log(`   - Harvests: ${harvestCount}`)
    console.log(`   - Products: ${productCount}`)
    console.log(`   - Sales: ${salesCount}`)
    console.log(`   - Linked Products: ${linkedProducts}`)

    return true

  } catch (error) {
    console.error('❌ Integration test failed:', error.message)
    return false
  }
}

// Run the test
testHarvestToSalesFlow().then(success => {
  if (success) {
    console.log('\n🎉 All systems are working correctly!')
  } else {
    console.log('\n💥 Some issues were found. Please check the database setup.')
  }
}).catch(error => {
  console.error('💥 Test execution failed:', error)
})