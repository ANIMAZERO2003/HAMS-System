# Harvest to Marketplace Integration Fixes

## Overview

This document details the fixes implemented to ensure that harvests added from the harvest section are properly displayed in the marketplace, and that sales revenue flows correctly to the farmer's sales & finance section.

## Issues Fixed

### 1. Marketplace Products API (`app/api/marketplace/products/route.ts`)

**Problem**: The marketplace was not showing products from harvests because the products table was empty.

**Solution**: 
- Added automatic product creation from harvests when no products are found
- Enhanced the API to check for existing harvests and convert them to marketplace products
- Products are created with default pricing and linked to their source harvest

**Key Changes**:
```typescript
// If no products found, try to create products from harvests
if (!products || products.length === 0) {
  // Get harvests that could be converted to products
  const harvests = await query(`
    SELECT h.id as harvest_id, h.crop_id, h.farmer_id, h.total_yield_kg,
           h.harvest_date, h.quality, h.organic_certified, c.crop_name,
           c.variety, u.full_name as farmerName, u.phone as farmerPhone,
           gsd.division_number as gsdLocation
    FROM harvests h
    JOIN crops c ON h.crop_id = c.id
    JOIN users u ON h.farmer_id = u.id
    LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
    WHERE h.status = 'completed' AND u.is_active = TRUE AND h.total_yield_kg > 0
  `)

  // Create products from harvests
  for (const harvest of harvests) {
    // Create product record in database
    await query(productSql, productParams)
  }
}
```

### 2. Purchase API (`app/api/marketplace/purchase/route.ts`)

**Problem**: Purchase transactions were stored in memory instead of the database, so sales data wasn't persistent.

**Solution**:
- Replaced in-memory storage with actual database transactions
- Created sales records in the `sales_transactions` table
- Updated product stock levels automatically
- Created notifications for farmers

**Key Changes**:
```typescript
// Create sales transaction record in database
const salesSql = `
  INSERT INTO sales_transactions (
    id, product_id, farmer_id, customer_id, order_number, transaction_date,
    quantity, unit_price_lkr, total_amount_lkr, commission_lkr, net_amount_lkr,
    payment_status, payment_method, order_status, delivery_method,
    delivery_address, delivery_date, invoice_number, transaction_fee_lkr,
    transport_cost_lkr, packaging_cost_lkr, quality_rating, customer_feedback,
    profit_lkr, expenses_lkr, net_profit_lkr, season, notes, created_at, updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?, 'paid', ?, 'confirmed', 'pickup',
    ?, NULL, CONCAT('INV-', ?), 0, 0, 0, 5, 'Good quality product', ?, 0, ?, 'Yala 2024', ?, NOW(), NOW()
  )
`

// Update product stock
const updateStockSql = `
  UPDATE products 
  SET stock_quantity = stock_quantity - ?, 
      sales_count = sales_count + 1,
      total_revenue_lkr = total_revenue_lkr + ?,
      updated_at = NOW()
  WHERE id = ?
`
```

### 3. Sales & Finance Reports (`app/api/reports/sales-finance/route.ts`)

**Problem**: Reports were showing mock data instead of actual sales transactions.

**Solution**:
- Replaced mock data with real database queries
- Fetch sales data from the `sales_transactions` table
- Include all relevant financial information (commission, net amount, profit, etc.)

**Key Changes**:
```typescript
// Fetch actual sales data from database
let sql = `
  SELECT 
    st.id,
    u.full_name as farmerName,
    gsd.division_number as gsd,
    gsd.division_name as location,
    cu.full_name as customerName,
    'Retail Chain' as customerType,
    p.product_name as productName,
    pc.name as productCategory,
    st.quantity,
    st.unit_price_lkr as unitPrice,
    st.total_amount_lkr as totalAmount,
    st.commission_lkr as commission,
    st.net_amount_lkr as netAmount,
    DATE(st.transaction_date) as transactionDate,
    DATE(st.payment_date) as paymentDate,
    st.payment_method as paymentMethod,
    st.payment_status as paymentStatus,
    st.order_status as orderStatus,
    st.delivery_method as deliveryMethod,
    st.invoice_number as invoiceNumber,
    st.transaction_fee_lkr as transactionFee,
    st.transport_cost_lkr as transportCost,
    st.packaging_cost_lkr as packagingCost,
    st.quality_rating as qualityRating,
    st.customer_feedback as customerFeedback,
    st.profit_lkr as profit,
    st.expenses_lkr as expenses,
    st.net_profit_lkr as netProfit,
    st.season,
    st.quality_grade as grade,
    p.organic_certified as organicCertified
  FROM sales_transactions st
  JOIN users u ON st.farmer_id = u.id
  JOIN products p ON st.product_id = p.id
  JOIN product_categories pc ON p.category_id = pc.id
  LEFT JOIN users cu ON st.customer_id = cu.id
  LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
  WHERE u.is_active = TRUE
`
```

### 4. Harvest API (`app/api/farmer/harvests/route.ts`)

**Problem**: Harvests weren't automatically creating marketplace products.

**Solution**:
- Added automatic product creation when a harvest is recorded
- Products are created with the harvest's crop information and yield
- Default pricing is applied, and products are marked as in stock

**Key Changes**:
```typescript
// Create marketplace product from harvest
let productRecord = null

try {
  // Get category ID for the product
  const categoryResult = await query(
    'SELECT id FROM product_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
    [harvestRecord?.crop_name || 'Fresh Vegetables']
  )
  
  const categoryId = categoryResult?.[0]?.id || 2

  // Create product from harvest
  const productSql = `
    INSERT INTO products (
      id, farmer_id, crop_id, category_id, product_name, variety, description,
      quality_grade, unit, unit_price_lkr, stock_quantity, stock_status,
      harvest_date, organic_certified, featured, status, created_at, updated_at
    ) VALUES (
      UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', ?, ?, FALSE, 'active', NOW(), NOW()
    )
  `

  const productParams = [
    harvestData.farmer_id,
    harvestRecord?.id,
    categoryId,
    harvestRecord?.crop_name || harvestData.crop_name,
    harvestRecord?.variety || null,
    `Harvest from ${harvestData.harvest_date}`,
    (harvestData.quality || 'standard').toLowerCase(),
    'kg',
    150, // Default price
    harvestData.total_yield_kg,
    harvestData.harvest_date,
    harvestData.organic_certified || false
  ]

  await query(productSql, productParams)
} catch (productError) {
  console.warn('Failed to create marketplace product, but harvest was created successfully:', productError?.message)
}
```

## Data Flow

### 1. Harvest Creation
1. Farmer records a harvest in the harvest section
2. Harvest data is saved to the `harvests` table
3. **NEW**: Automatic product creation in the `products` table
4. Product is linked to the harvest via `crop_id` and `harvest_date`

### 2. Marketplace Display
1. Customer visits marketplace
2. Products API checks for existing products
3. **NEW**: If no products exist, creates products from completed harvests
4. Products are displayed with farmer information and pricing

### 3. Purchase Process
1. Customer purchases product from marketplace
2. **NEW**: Sales transaction is created in `sales_transactions` table
3. Product stock is automatically updated
4. Farmer receives notification about the sale
5. Commission and net amounts are calculated

### 4. Sales & Finance Reports
1. Farmer views sales & finance section
2. **NEW**: Reports fetch actual data from `sales_transactions` table
3. Revenue, commission, and profit calculations are based on real transactions
4. Data can be filtered by date, GSD, or farmer

## Database Schema Requirements

The following tables must exist in the database:

### Required Tables
- `harvests` - Stores harvest records
- `products` - Stores marketplace products
- `sales_transactions` - Stores purchase transactions
- `users` - Stores user information (farmers, customers, admins)
- `crops` - Stores crop information
- `product_categories` - Stores product categories
- `grama_sewa_divisions` - Stores GSD information
- `notifications` - Stores system notifications

### Key Relationships
- `harvests.crop_id` → `crops.id`
- `products.crop_id` → `crops.id`
- `products.farmer_id` → `users.id`
- `sales_transactions.product_id` → `products.id`
- `sales_transactions.farmer_id` → `users.id`
- `sales_transactions.customer_id` → `users.id`

## Testing

A comprehensive test script is available at `test_harvest_sales_integration.js` that verifies:

1. All required tables exist
2. Harvests are being recorded
3. Products are being created from harvests
4. Sales transactions are being recorded
5. Revenue flows correctly to farmers
6. Reports show actual data

## Benefits

1. **Complete Integration**: Harvests automatically appear in marketplace
2. **Real Sales Data**: All transactions are persisted in database
3. **Accurate Reporting**: Sales & finance shows real revenue data
4. **Stock Management**: Product inventory is automatically updated
5. **Farmer Notifications**: Farmers are notified of sales
6. **Commission Tracking**: System tracks commissions and net revenue

## Next Steps

1. Test the complete flow with real data
2. Verify that all API endpoints work correctly
3. Ensure proper error handling and validation
4. Consider adding more sophisticated pricing algorithms
5. Add analytics and reporting dashboards
6. Implement advanced filtering and search capabilities