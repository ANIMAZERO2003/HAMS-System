import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// Commission rate for the platform
const COMMISSION_RATE = 0.05

interface PaymentRequest {
  customerId: string
  customerName: string
  customerEmail?: string
  customerPhone: string
  paymentMethod: 'card' | 'bank_transfer' | 'digital_wallet' | 'cash_on_delivery'
  cardDetails?: {
    cardNumber: string
    cardholderName: string
    expiryMonth: number
    expiryYear: number
    cvv: string
    cardType: 'visa' | 'mastercard' | 'amex' | 'discover'
  }
  billingAddress?: string
  deliveryAddress?: string
  saveCard?: boolean
}

// Process payment and create order
export async function POST(request: NextRequest) {
  try {
    const paymentData: PaymentRequest = await request.json()

    // Validate required fields
    if (!paymentData.customerId || !paymentData.customerName || !paymentData.customerPhone) {
      return NextResponse.json(
        { error: 'Customer ID, name, and phone are required' },
        { status: 400 }
      )
    }

    if (!paymentData.paymentMethod) {
      return NextResponse.json(
        { error: 'Payment method is required' },
        { status: 400 }
      )
    }

    // Get customer's cart
    const cartSql = `
      SELECT 
        sc.id as cartId,
        sc.product_id as productId,
        sc.quantity,
        sc.unit_price_lkr as unitPrice,
        p.product_name as productName,
        p.farmer_id as farmerId,
        u.full_name as farmerName,
        p.stock_quantity as stockQuantity
      FROM shopping_carts sc
      JOIN products p ON sc.product_id = p.id
      JOIN users u ON p.farmer_id = u.id
      WHERE sc.customer_id = ? AND p.status = 'active'
      ORDER BY sc.added_at DESC
    `

    const cartItems = await query(cartSql, [paymentData.customerId]) as any[]

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    // Calculate totals
    const subtotal = cartItems.reduce((sum: number, item: any) => {
      return sum + (parseFloat(item.quantity) * parseFloat(item.unitPrice))
    }, 0)
    const commission = subtotal * COMMISSION_RATE
    const netAmount = subtotal - commission
    const deliveryCharge = subtotal > 0 ? 500 : 0
    const totalAmount = subtotal + deliveryCharge

    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    const paymentId = crypto.randomUUID()
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

    // Simulate payment processing (in real implementation, this would call a payment gateway)
    const paymentResult = await simulatePaymentGateway(paymentData, totalAmount)

    if (!paymentResult.success) {
      // Log failed payment
      await logPaymentTransaction({
        id: paymentId,
        customerId: paymentData.customerId,
        orderNumber,
        paymentMethod: paymentData.paymentMethod,
        grossAmountLkr: totalAmount,
        commissionLkr: commission,
        netAmountLkr: netAmount,
        status: 'failed',
        gatewayResponse: paymentResult,
        billingName: paymentData.customerName,
        billingEmail: paymentData.customerEmail,
        billingPhone: paymentData.customerPhone
      })

      return NextResponse.json(
        { error: 'Payment failed', details: paymentResult.error },
        { status: 400 }
      )
    }

    // Create sales transactions for each farmer
    const salesRecords: any[] = []
    const farmerGroups: Record<string, any[]> = {}

    // Group items by farmer
    for (const item of cartItems) {
      if (!farmerGroups[item.farmerId]) {
        farmerGroups[item.farmerId] = []
      }
      farmerGroups[item.farmerId].push(item)
    }

    // Create sales records for each farmer
    for (const [farmerId, items] of Object.entries(farmerGroups)) {
      const farmerItems = items as any[]
      const farmerTotal = farmerItems.reduce((sum: number, item: any) => {
        return sum + (parseFloat(item.quantity) * parseFloat(item.unitPrice))
      }, 0)
      const farmerCommission = farmerTotal * COMMISSION_RATE
      const farmerNet = farmerTotal - farmerCommission

      for (const item of farmerItems) {
        const saleId = crypto.randomUUID()
        const itemTotal = parseFloat(item.quantity) * parseFloat(item.unitPrice)
        const itemCommission = itemTotal * COMMISSION_RATE
        const itemNet = itemTotal - itemCommission

        // Create sales transaction
        const salesSql = `
          INSERT INTO sales_transactions (
            id, product_id, farmer_id, customer_id, order_number, transaction_date,
            quantity, unit_price_lkr, total_amount_lkr, commission_lkr, net_amount_lkr,
            payment_status, payment_method, order_status, delivery_method,
            delivery_address, invoice_number, transaction_fee_lkr,
            transport_cost_lkr, packaging_cost_lkr, quality_rating,
            created_at, updated_at
          ) VALUES (
            ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?, 'paid', ?, 'confirmed', 'pickup',
            ?, CONCAT('INV-', ?), 0, 0, 0, 5, NOW(), NOW()
          )
        `

        await query(salesSql, [
          saleId,
          item.productId,
          farmerId,
          paymentData.customerId,
          orderNumber,
          item.quantity,
          item.unitPrice,
          itemTotal,
          itemCommission,
          itemNet,
          paymentData.paymentMethod,
          paymentData.deliveryAddress || paymentData.billingAddress || '',
          orderNumber
        ])

        // Update product stock
        const updateStockSql = `
          UPDATE products 
          SET stock_quantity = stock_quantity - ?, 
              sales_count = sales_count + 1,
              total_revenue_lkr = total_revenue_lkr + ?,
              updated_at = NOW()
          WHERE id = ?
        `
        await query(updateStockSql, [item.quantity, itemTotal, item.productId])

        // Create notification for farmer
        const notificationId = crypto.randomUUID()
        const notificationSql = `
          INSERT INTO notifications (
            id, user_id, title, message, type, category, priority, 
            action_url, action_text, is_read, is_archived, expires_at, 
            metadata, created_at
          ) VALUES (
            ?, ?, ?, ?, 'success', 'order', 'high', 
            '/farmer/sales', 'View Sale', FALSE, FALSE,
            DATE_ADD(NOW(), INTERVAL 7 DAY), ?, NOW()
          )
        `
        await query(notificationSql, [
          notificationId,
          farmerId,
          'New Sale Notification',
          `${paymentData.customerName} purchased ${item.quantity}kg of ${item.productName} for Rs. ${itemTotal.toFixed(2)}`,
          JSON.stringify({
            orderNumber,
            saleId,
            customerName: paymentData.customerName,
            customerPhone: paymentData.customerPhone,
            productName: item.productName,
            quantity: item.quantity,
            totalPrice: itemTotal
          })
        ])

        salesRecords.push({
          saleId,
          productId: item.productId,
          productName: item.productName,
          farmerId,
          farmerName: item.farmerName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: itemTotal
        })
      }
    }

    // Log successful payment
    await logPaymentTransaction({
      id: paymentId,
      customerId: paymentData.customerId,
      orderNumber,
      paymentMethod: paymentData.paymentMethod,
      cardBrand: paymentData.cardDetails?.cardType,
      cardLastFour: paymentData.cardDetails?.cardNumber?.slice(-4),
      grossAmountLkr: totalAmount,
      commissionLkr: commission,
      netAmountLkr: netAmount,
      status: 'completed',
      transactionId,
      gatewayResponse: paymentResult,
      billingName: paymentData.customerName,
      billingEmail: paymentData.customerEmail,
      billingPhone: paymentData.customerPhone,
      billingAddress: paymentData.billingAddress
    })

    // Save card if requested and payment was successful
    if (paymentData.saveCard && paymentData.cardDetails) {
      await saveCardDetails({
        customerId: paymentData.customerId,
        paymentTransactionId: paymentId,
        cardType: paymentData.cardDetails.cardType,
        cardLastFour: paymentData.cardDetails.cardNumber.slice(-4),
        expiryMonth: paymentData.cardDetails.expiryMonth,
        expiryYear: paymentData.cardDetails.expiryYear
      })
    }

    // Clear customer's cart after successful purchase
    await query('DELETE FROM shopping_carts WHERE customer_id = ?', [paymentData.customerId])

    return NextResponse.json({
      success: true,
      message: 'Payment processed successfully',
      data: {
        paymentId,
        orderNumber,
        transactionId,
        totalAmount,
        commission,
        netAmount,
        deliveryCharge,
        salesRecords,
        notificationsSent: farmerGroups.size
      }
    })

  } catch (error: any) {
    console.error('Payment processing error:', error)
    return NextResponse.json(
      { error: 'Payment processing failed', details: error.message },
      { status: 500 }
    )
  }
}

// GET - Get payment history for a customer
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get('customerId')

    if (!customerId) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      )
    }

    const sql = `
      SELECT 
        pt.*,
        (SELECT COUNT(*) FROM sales_transactions st WHERE st.order_number = pt.order_number) as itemCount
      FROM payment_transactions pt
      WHERE pt.customer_id = ?
      ORDER BY pt.created_at DESC
    `

    const payments = await query(sql, [customerId]) as any[]

    return NextResponse.json({
      success: true,
      data: payments || []
    })

  } catch (error: any) {
    console.error('Error fetching payment history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment history', details: error.message },
      { status: 500 }
    )
  }
}

// Simulate payment gateway (replace with real payment gateway integration)
async function simulatePaymentGateway(paymentData: PaymentRequest, amount: number): Promise<{
  success: boolean
  transactionId?: string
  authorizationCode?: string
  error?: string
}> {
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 500))

  // Simulate card validation
  if (paymentData.paymentMethod === 'card') {
    if (!paymentData.cardDetails) {
      return { success: false, error: 'Card details are required' }
    }

    const { cardNumber, expiryMonth, expiryYear, cvv } = paymentData.cardDetails

    // Basic card validation (in real implementation, this would be handled by payment gateway)
    if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 19) {
      return { success: false, error: 'Invalid card number' }
    }

    if (!expiryMonth || !expiryYear || expiryMonth < 1 || expiryMonth > 12) {
      return { success: false, error: 'Invalid expiry date' }
    }

    if (!cvv || cvv.length < 3 || cvv.length > 4) {
      return { success: false, error: 'Invalid CVV' }
    }

    // Simulate card type detection
    const cardType = detectCardType(cardNumber)
    if (cardType !== paymentData.cardDetails.cardType) {
      return { success: false, error: 'Card type mismatch' }
    }

    // Simulate successful payment (90% success rate for testing)
    if (Math.random() > 0.1) {
      return {
        success: true,
        transactionId: `TXN-${Date.now()}`,
        authorizationCode: `AUTH-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
      }
    } else {
      return { success: false, error: 'Payment declined by bank' }
    }
  }

  // For non-card payments, always succeed in simulation
  return {
    success: true,
    transactionId: `TXN-${Date.now()}`,
    authorizationCode: `AUTH-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
  }
}

// Detect card type from card number
function detectCardType(cardNumber: string): 'visa' | 'mastercard' | 'amex' | 'discover' {
  const cleanNumber = cardNumber.replace(/\s/g, '')

  if (/^4/.test(cleanNumber)) return 'visa'
  if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) return 'mastercard'
  if (/^3[47]/.test(cleanNumber)) return 'amex'
  if (/^6(?:011|5)/.test(cleanNumber)) return 'discover'

  return 'visa' // Default
}

// Log payment transaction to database
async function logPaymentTransaction(data: {
  id: string
  customerId: string
  orderNumber: string
  paymentMethod: string
  cardBrand?: string
  cardLastFour?: string
  grossAmountLkr: number
  commissionLkr: number
  netAmountLkr: number
  status: string
  transactionId?: string
  gatewayResponse?: any
  billingName: string
  billingEmail?: string
  billingPhone: string
  billingAddress?: string
}): Promise<void> {
  const sql = `
    INSERT INTO payment_transactions (
      id, customer_id, order_number, payment_method, card_brand, card_last_four,
      gross_amount_lkr, commission_lkr, net_amount_lkr, payment_status,
      transaction_id, payment_gateway_response, billing_name, billing_email,
      billing_phone, billing_address, completed_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW())
  `

  await query(sql, [
    data.id,
    data.customerId,
    data.orderNumber,
    data.paymentMethod,
    data.cardBrand || null,
    data.cardLastFour || null,
    data.grossAmountLkr,
    data.commissionLkr,
    data.netAmountLkr,
    data.status,
    data.transactionId || null,
    JSON.stringify(data.gatewayResponse || {}),
    data.billingName,
    data.billingEmail || null,
    data.billingPhone,
    data.billingAddress || null
  ])

  // Update completed_at for successful payments
  if (data.status === 'completed') {
    await query(
      'UPDATE payment_transactions SET completed_at = NOW() WHERE id = ?',
      [data.id]
    )
  }
}

// Save card details (tokenized)
async function saveCardDetails(data: {
  customerId: string
  paymentTransactionId: string
  cardType: string
  cardLastFour: string
  expiryMonth: number
  expiryYear: number
}): Promise<void> {
  const sql = `
    INSERT INTO saved_cards (
      id, customer_id, payment_transaction_id, card_token, card_type,
      card_last_four, expiry_month, expiry_year, created_at, updated_at
    ) VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
  `

  // Generate a fake token (in real implementation, this comes from payment gateway)
  const cardToken = `tok_${crypto.randomUUID().replace(/-/g, '')}`

  await query(sql, [
    data.customerId,
    data.paymentTransactionId,
    cardToken,
    data.cardType,
    data.cardLastFour,
    data.expiryMonth,
    data.expiryYear
  ])
}
