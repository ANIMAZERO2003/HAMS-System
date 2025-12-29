'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

interface CartItem {
  id: string
  productId: string
  productName: string
  farmerName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  imageUrl?: string
}

interface PaymentGatewayProps {
  customerId: string
  customerName: string
  customerEmail?: string
  customerPhone: string
  cartItems: CartItem[]
  onPaymentSuccess: (result: any) => void
  onPaymentError: (error: string) => void
  onCancel: () => void
}

export default function PaymentGateway({
  customerId,
  customerName,
  customerEmail,
  customerPhone,
  cartItems,
  onPaymentSuccess,
  onPaymentError,
  onCancel
}: PaymentGatewayProps) {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank_transfer' | 'digital_wallet' | 'cash_on_delivery'>('card')
  const [isProcessing, setIsProcessing] = useState(false)
  const [saveCard, setSaveCard] = useState(false)

  // Card details
  const [cardNumber, setCardNumber] = useState('')
  const [cardholderName, setCardholderName] = useState('')
  const [expiryMonth, setExpiryMonth] = useState('')
  const [expiryYear, setExpiryYear] = useState('')
  const [cvv, setCvv] = useState('')
  const [cardType, setCardType] = useState<'visa' | 'mastercard' | 'amex' | 'discover'>('visa')

  // Billing info
  const [billingName, setBillingName] = useState(customerName)
  const [billingEmail, setBillingEmail] = useState(customerEmail || '')
  const [billingPhone, setBillingPhone] = useState(customerPhone)
  const [billingAddress, setBillingAddress] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0)
  const deliveryCharge = subtotal > 0 ? 500 : 0
  const total = subtotal + deliveryCharge

  // Detect card type
  const detectCardType = (number: string) => {
    const clean = number.replace(/\s/g, '')
    if (/^4/.test(clean)) return 'visa'
    if (/^5[1-5]/.test(clean) || /^2[2-7]/.test(clean)) return 'mastercard'
    if (/^3[47]/.test(clean)) return 'amex'
    if (/^6(?:011|5)/.test(clean)) return 'discover'
    return 'visa'
  }

  // Format card number
  const formatCardNumber = (value: string) => {
    const clean = value.replace(/\D/g, '')
    const groups = clean.match(/.{1,4}/g)
    return groups ? groups.join(' ').substring(0, 19) : ''
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value)
    setCardNumber(formatted)
    setCardType(detectCardType(formatted))
  }

  // Validate form
  const validateForm = () => {
    if (paymentMethod === 'card') {
      if (!cardNumber || cardNumber.replace(/\s/g, '').length < 13) {
        onPaymentError('Please enter a valid card number')
        return false
      }
      if (!cardholderName.trim()) {
        onPaymentError('Please enter the cardholder name')
        return false
      }
      if (!expiryMonth || !expiryYear) {
        onPaymentError('Please enter the expiry date')
        return false
      }
      if (!cvv || cvv.length < 3) {
        onPaymentError('Please enter a valid CVV')
        return false
      }
    }

    if (!billingName.trim()) {
      onPaymentError('Please enter the billing name')
      return false
    }

    if (!billingPhone.trim()) {
      onPaymentError('Please enter the billing phone number')
      return false
    }

    return true
  }

  // Process payment
  const handlePayment = async () => {
    if (!validateForm()) return

    setIsProcessing(true)

    try {
      const response = await fetch('/api/marketplace/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customerId,
          customerName,
          customerEmail,
          customerPhone,
          paymentMethod,
          cardDetails: paymentMethod === 'card' ? {
            cardNumber: cardNumber.replace(/\s/g, ''),
            cardholderName,
            expiryMonth: parseInt(expiryMonth),
            expiryYear: parseInt(expiryYear),
            cvv,
            cardType
          } : undefined,
          billingName,
          billingEmail,
          billingPhone,
          billingAddress,
          deliveryAddress: deliveryAddress || billingAddress,
          saveCard
        })
      })

      const result = await response.json()

      if (result.success) {
        onPaymentSuccess(result.data)
      } else {
        onPaymentError(result.error || 'Payment failed')
      }
    } catch (error: any) {
      onPaymentError(error.message || 'An error occurred during payment')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
          <CardDescription>{cartItems.length} items in your cart</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {cartItems.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>{item.productName} x {item.quantity}</span>
                <span>Rs. {item.totalPrice.toFixed(2)}</span>
              </div>
            ))}
            <hr />
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>Rs. {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Delivery Charge</span>
              <span>Rs. {deliveryCharge.toFixed(2)}</span>
            </div>
            <hr />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>Rs. {total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={paymentMethod}
            onValueChange={(value) => setPaymentMethod(value as any)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="card" id="card" />
              <Label htmlFor="card" className="cursor-pointer">
                Credit/Debit Card
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="bank_transfer" id="bank_transfer" />
              <Label htmlFor="bank_transfer" className="cursor-pointer">
                Bank Transfer
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="digital_wallet" id="digital_wallet" />
              <Label htmlFor="digital_wallet" className="cursor-pointer">
                Digital Wallet
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="cash_on_delivery" id="cash_on_delivery" />
              <Label htmlFor="cash_on_delivery" className="cursor-pointer">
                Cash on Delivery
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Card Details (only for card payment) */}
      {paymentMethod === 'card' && (
        <Card>
          <CardHeader>
            <CardTitle>Card Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Card Type Indicator */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-muted-foreground">Card Type:</span>
              <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                cardType === 'visa' ? 'bg-blue-100 text-blue-700' :
                cardType === 'mastercard' ? 'bg-orange-100 text-orange-700' :
                cardType === 'amex' ? 'bg-blue-100 text-blue-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {cardType}
              </span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={handleCardNumberChange}
                maxLength={19}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardholderName">Cardholder Name</Label>
              <Input
                id="cardholderName"
                placeholder="John Doe"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiryMonth">Month</Label>
                <Input
                  id="expiryMonth"
                  placeholder="MM"
                  value={expiryMonth}
                  onChange={(e) => setExpiryMonth(e.target.value.replace(/\D/g, ''))}
                  maxLength={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiryYear">Year</Label>
                <Input
                  id="expiryYear"
                  placeholder="YYYY"
                  value={expiryYear}
                  onChange={(e) => setExpiryYear(e.target.value.replace(/\D/g, ''))}
                  maxLength={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  type="password"
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                  maxLength={4}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="saveCard"
                checked={saveCard}
                onChange={(e) => setSaveCard(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="saveCard" className="cursor-pointer">
                Save card for future payments
              </Label>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Information */}
      <Card>
        <CardHeader>
          <CardTitle>Billing Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="billingName">Full Name *</Label>
              <Input
                id="billingName"
                placeholder="John Doe"
                value={billingName}
                onChange={(e) => setBillingName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="billingEmail">Email</Label>
              <Input
                id="billingEmail"
                type="email"
                placeholder="john@example.com"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="billingPhone">Phone Number *</Label>
              <Input
                id="billingPhone"
                placeholder="+94 77 123 4567"
                value={billingPhone}
                onChange={(e) => setBillingPhone(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="billingAddress">Billing Address</Label>
              <Input
                id="billingAddress"
                placeholder="123 Main Street, Colombo"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deliveryAddress">Delivery Address (if different from billing)</Label>
            <Input
              id="deliveryAddress"
              placeholder="456 Other Street, Kandy"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          onClick={handlePayment}
          disabled={isProcessing}
          className="flex-1"
        >
          {isProcessing ? 'Processing...' : `Pay Rs. ${total.toFixed(2)}`}
        </Button>
      </div>
    </div>
  )
}
