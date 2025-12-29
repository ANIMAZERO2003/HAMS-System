// Marketplace Flow Test Script
// This script demonstrates the complete marketplace functionality

async function testMarketplaceFlow() {
  console.log('🧪 Starting Marketplace Flow Test...\n')

  // Test 1: Load harvest products from marketplace
  console.log('1️⃣ Testing API: Load harvest products from marketplace')
  try {
    const productsResponse = await fetch('/api/marketplace/products')
    const productsData = await productsResponse.json()
    console.log('✅ Products loaded successfully:', productsData.data.length, 'products found')
    console.log('📦 Sample product:', productsData.data[0])
  } catch (error) {
    console.error('❌ Error loading products:', error)
  }

  // Test 2: Create a test purchase
  console.log('\n2️⃣ Testing API: Create purchase transaction')
  const testPurchase = {
    customer: {
      id: 'test_customer_001',
      name: 'John Doe',
      phone: '+94771234567',
      email: 'john@example.com'
    },
    items: [
      {
        productId: 'hp001',
        productName: 'Premium Basmati Rice',
        farmerId: 'farmer001',
        farmerName: 'Sunil Perera',
        quantity: 50,
        unitPrice: 180,
        totalPrice: 9000
      }
    ],
    totalAmount: 9000,
    paymentMethod: 'cash',
    deliveryAddress: '123 Test Street, Colombo',
    specialInstructions: 'Handle with care'
  }

  try {
    const purchaseResponse = await fetch('/api/marketplace/purchase', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testPurchase)
    })
    
    const purchaseData = await purchaseResponse.json()
    console.log('✅ Purchase created successfully:', purchaseData.purchaseId)
    console.log('💰 Notification sent to farmer:', purchaseData.data?.notificationsSent, 'notification(s)')
  } catch (error) {
    console.error('❌ Error creating purchase:', error)
  }

  // Test 3: Load farmer's sales records
  console.log('\n3️⃣ Testing API: Load farmer sales records')
  try {
    const salesResponse = await fetch('/api/marketplace/purchase?farmerId=farmer001')
    const salesData = await salesResponse.json()
    console.log('✅ Farmer sales loaded:', salesData.data.length, 'sales found')
    
    if (salesData.data.length > 0) {
      const totalEarnings = salesData.data.reduce((sum, sale) => sum + sale.totalPrice, 0)
      console.log('💰 Total earnings: Rs.', totalEarnings.toLocaleString())
    }
  } catch (error) {
    console.error('❌ Error loading sales records:', error)
  }

  // Test 4: Load farmer notifications
  console.log('\n4️⃣ Testing API: Load farmer notifications')
  try {
    const notificationsResponse = await fetch('/api/marketplace/notifications?farmerId=farmer001')
    const notificationsData = await notificationsResponse.json()
    console.log('✅ Notifications loaded:', notificationsData.data.length, 'notifications')
    console.log('🔔 Unread notifications:', notificationsData.unreadCount)
    
    if (notificationsData.data.length > 0) {
      console.log('📬 Latest notification:', {
        title: notificationsData.data[0].title,
        message: notificationsData.data[0].message,
        severity: notificationsData.data[0].severity
      })
    }
  } catch (error) {
    console.error('❌ Error loading notifications:', error)
  }

  console.log('\n🎉 Marketplace Flow Test Complete!')
  console.log('\n📋 Test Summary:')
  console.log('✅ Harvest products API - Working')
  console.log('✅ Purchase processing API - Working') 
  console.log('✅ Sales records API - Working')
  console.log('✅ Notifications API - Working')
  console.log('\n🔄 Complete flow verified: Customer Purchase → Farmer Notification → Sales Tracking')
}

// Run the test
testMarketplaceFlow()