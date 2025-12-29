import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

interface CartItem {
  id: string
  customerId: string
  productId: string
  productName: string
  farmerName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  imageUrl?: string
  inStock: boolean
  addedAt: string
}

// GET - Get customer's cart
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
        sc.id,
        sc.customer_id as customerId,
        sc.product_id as productId,
        p.product_name as productName,
        u.full_name as farmerName,
        sc.quantity,
        sc.unit_price_lkr as unitPrice,
        sc.total_price_lkr as totalPrice,
        p.image_urls as imageUrls,
        p.stock_quantity > 0 as inStock,
        sc.added_at as addedAt
      FROM shopping_carts sc
      JOIN products p ON sc.product_id = p.id
      JOIN users u ON p.farmer_id = u.id
      WHERE sc.customer_id = ?
      ORDER BY sc.added_at DESC
    `

    const cartItems = await query(sql, [customerId]) as any[]

    // Transform image URLs if present
    const transformedItems: CartItem[] = (cartItems || []).map(item => ({
      id: item.id,
      customerId: item.customerId,
      productId: item.productId,
      productName: item.productName,
      farmerName: item.farmerName,
      quantity: parseFloat(item.quantity) || 0,
      unitPrice: parseFloat(item.unitPrice) || 0,
      totalPrice: parseFloat(item.totalPrice) || 0,
      imageUrl: item.imageUrls ? JSON.parse(item.imageUrls)[0] : undefined,
      inStock: item.inStock,
      addedAt: item.addedAt
    }))

    // Calculate totals
    const subtotal = transformedItems.reduce((sum, item) => sum + item.totalPrice, 0)
    const deliveryCharge = subtotal > 0 ? 500 : 0 // Default delivery charge
    const total = subtotal + deliveryCharge
    const itemCount = transformedItems.reduce((sum, item) => sum + item.quantity, 0)

    return NextResponse.json({
      success: true,
      data: {
        items: transformedItems,
        summary: {
          itemCount,
          subtotal,
          deliveryCharge,
          total
        }
      }
    })

  } catch (error: any) {
    console.error('Error fetching cart:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cart', details: error.message },
      { status: 500 }
    )
  }
}

// POST - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const cartData = await request.json()
    const { customerId, productId, quantity = 1 } = cartData

    if (!customerId || !productId) {
      return NextResponse.json(
        { error: 'Customer ID and Product ID are required' },
        { status: 400 }
      )
    }

    // Get product details
    const productSql = `
      SELECT p.*, u.full_name as farmerName
      FROM products p
      JOIN users u ON p.farmer_id = u.id
      WHERE p.id = ? AND p.status = 'active'
    `
    const product = await query(productSql, [productId]) as any[]

    if (!product || product.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    const productData = product[0]

    // Check stock availability
    if (parseFloat(productData.stock_quantity) < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock available' },
        { status: 400 }
      )
    }

    // Check if item already exists in cart
    const existingCartSql = `
      SELECT id, quantity FROM shopping_carts 
      WHERE customer_id = ? AND product_id = ?
    `
    const existingCart = await query(existingCartSql, [customerId, productId]) as any[]

    let cartId
    if (existingCart && existingCart.length > 0) {
      // Update existing cart item
      const newQuantity = parseFloat(existingCart[0].quantity) + quantity
      if (parseFloat(productData.stock_quantity) < newQuantity) {
        return NextResponse.json(
          { error: 'Total quantity exceeds available stock' },
          { status: 400 }
        )
      }

      const updateSql = `
        UPDATE shopping_carts 
        SET quantity = ?, updated_at = NOW()
        WHERE id = ?
      `
      await query(updateSql, [newQuantity, existingCart[0].id])
      cartId = existingCart[0].id
    } else {
      // Add new item to cart
      cartId = crypto.randomUUID()
      const insertSql = `
        INSERT INTO shopping_carts (
          id, customer_id, product_id, quantity, unit_price_lkr, 
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, NOW(), NOW())
      `
      await query(insertSql, [
        cartId,
        customerId,
        productId,
        quantity,
        productData.unit_price_lkr
      ])
    }

    return NextResponse.json({
      success: true,
      message: 'Item added to cart successfully',
      data: {
        cartId,
        productId,
        quantity: existingCart && existingCart.length > 0 
          ? parseFloat(existingCart[0].quantity) + quantity 
          : quantity
      }
    })

  } catch (error: any) {
    console.error('Error adding to cart:', error)
    return NextResponse.json(
      { error: 'Failed to add item to cart', details: error.message },
      { status: 500 }
    )
  }
}

// PUT - Update cart item quantity
export async function PUT(request: NextRequest) {
  try {
    const updateData = await request.json()
    const { cartId, quantity } = updateData

    if (!cartId || quantity === undefined) {
      return NextResponse.json(
        { error: 'Cart ID and quantity are required' },
        { status: 400 }
      )
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      await query('DELETE FROM shopping_carts WHERE id = ?', [cartId])
      return NextResponse.json({
        success: true,
        message: 'Item removed from cart'
      })
    }

    // Get current cart item with product details
    const cartSql = `
      SELECT sc.*, p.stock_quantity 
      FROM shopping_carts sc
      JOIN products p ON sc.product_id = p.id
      WHERE sc.id = ?
    `
    const cartItem = await query(cartSql, [cartId]) as any[]

    if (!cartItem || cartItem.length === 0) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      )
    }

    // Check stock availability
    if (parseFloat(cartItem[0].stock_quantity) < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock available' },
        { status: 400 }
      )
    }

    // Update quantity
    await query(
      'UPDATE shopping_carts SET quantity = ?, updated_at = NOW() WHERE id = ?',
      [quantity, cartId]
    )

    return NextResponse.json({
      success: true,
      message: 'Cart updated successfully'
    })

  } catch (error: any) {
    console.error('Error updating cart:', error)
    return NextResponse.json(
      { error: 'Failed to update cart', details: error.message },
      { status: 500 }
    )
  }
}

// DELETE - Remove item from cart
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const cartId = searchParams.get('cartId')
    const customerId = searchParams.get('customerId')

    if (!cartId) {
      return NextResponse.json(
        { error: 'Cart ID is required' },
        { status: 400 }
      )
    }

    // If customerId provided, verify ownership
    if (customerId) {
      const verifySql = 'SELECT id FROM shopping_carts WHERE id = ? AND customer_id = ?'
      const verify = await query(verifySql, [cartId, customerId]) as any[]
      if (!verify || verify.length === 0) {
        return NextResponse.json(
          { error: 'Cart item not found or access denied' },
          { status: 403 }
        )
      }
    }

    await query('DELETE FROM shopping_carts WHERE id = ?', [cartId])

    return NextResponse.json({
      success: true,
      message: 'Item removed from cart successfully'
    })

  } catch (error: any) {
    console.error('Error removing from cart:', error)
    return NextResponse.json(
      { error: 'Failed to remove item from cart', details: error.message },
      { status: 500 }
    )
  }
}
