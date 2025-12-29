'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Trash2, ShoppingCart as CartIcon, Plus, Minus, ArrowRight } from 'lucide-react'

interface CartItem {
  id: string
  productId: string
  productName: string
  farmerName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  imageUrl?: string
  inStock: boolean
}

interface ShoppingCartProps {
  customerId: string
  onCheckout: (items: CartItem[], total: number) => void
  onClose: () => void
}

export default function ShoppingCart({ customerId, onCheckout, onClose }: ShoppingCartProps) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch cart items
  useEffect(() => {
    fetchCart()
  }, [customerId])

  const fetchCart = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/marketplace/cart?customerId=${customerId}`)
      const result = await response.json()

      if (result.success) {
        setItems(result.data.items)
      } else {
        setError(result.error || 'Failed to fetch cart')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  // Update item quantity
  const updateQuantity = async (cartId: string, quantity: number) => {
    try {
      const response = await fetch('/api/marketplace/cart', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ cartId, quantity })
      })

      const result = await response.json()

      if (result.success) {
        // Update local state
        setItems(prev => prev.map(item => {
          if (item.id === cartId) {
            const newQty = Math.max(0, quantity)
            return {
              ...item,
              quantity: newQty,
              totalPrice: newQty * item.unitPrice
            }
          }
          return item
        }).filter(item => item.quantity > 0))
      } else {
        setError(result.error || 'Failed to update quantity')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  // Remove item from cart
  const removeItem = async (cartId: string) => {
    try {
      const response = await fetch(`/api/marketplace/cart?cartId=${cartId}`, {
        method: 'DELETE'
      })

      const result = await response.json()

      if (result.success) {
        setItems(prev => prev.filter(item => item.id !== cartId))
      } else {
        setError(result.error || 'Failed to remove item')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  // Add to cart
  const addToCart = async (productId: string, quantity: number = 1) => {
    try {
      const response = await fetch('/api/marketplace/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ customerId, productId, quantity })
      })

      const result = await response.json()

      if (result.success) {
        fetchCart() // Refresh cart
        return true
      } else {
        setError(result.error || 'Failed to add to cart')
        return false
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
      return false
    }
  }

  // Calculate totals
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0)
  const deliveryCharge = subtotal > 0 ? 500 : 0
  const total = subtotal + deliveryCharge

  // Handle checkout
  const handleCheckout = () => {
    if (items.length > 0) {
      onCheckout(items, total)
    }
  }

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <CartIcon className="w-12 h-12 mx-auto text-muted-foreground animate-pulse" />
            <p className="mt-4 text-muted-foreground">Loading cart...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <CartIcon className="w-5 h-5" />
          Shopping Cart
        </CardTitle>
        <span className="text-sm text-muted-foreground">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="text-center py-12">
            <CartIcon className="w-12 h-12 mx-auto text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">Your cart is empty</p>
            <Button variant="outline" className="mt-4" onClick={onClose}>
              Continue Shopping
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Cart Items */}
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-4 p-3 rounded-lg border ${
                    !item.inStock ? 'bg-red-50 border-red-200' : 'bg-card'
                  }`}
                >
                  {/* Product Image */}
                  <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-full h-full object-cover rounded-md"
                      />
                    ) : (
                      <CartIcon className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{item.productName}</h3>
                    <p className="text-sm text-muted-foreground">by {item.farmerName}</p>
                    <p className="text-sm font-medium">Rs. {item.unitPrice.toFixed(2)} / unit</p>
                    {!item.inStock && (
                      <p className="text-sm text-red-500">Out of stock</p>
                    )}
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={!item.inStock}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 0)}
                      className="w-16 h-8 text-center"
                      min={0}
                      disabled={!item.inStock}
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={!item.inStock}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Item Total */}
                  <div className="text-right">
                    <p className="font-medium">Rs. {item.totalPrice.toFixed(2)}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery Charge</span>
                <span>Rs. {deliveryCharge.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span>Rs. {total.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={handleCheckout}
              disabled={items.length === 0 || items.some(item => !item.inStock)}
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Helper function to add product to cart from product card
export const useCart = (customerId: string) => {
  const addToCart = async (productId: string, quantity: number = 1) => {
    try {
      const response = await fetch('/api/marketplace/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ customerId, productId, quantity })
      })

      const result = await response.json()
      return result.success
    } catch (err) {
      console.error('Error adding to cart:', err)
      return false
    }
  }

  return { addToCart }
}
