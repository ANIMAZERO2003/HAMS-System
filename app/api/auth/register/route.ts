import { NextRequest, NextResponse } from 'next/server'
import { users, User, validatePhoneNumber, hashPassword, checkAdminLimit, checkPhoneNumberUsage } from '@/lib/auth-store'

export async function POST(request: NextRequest) {
  try {
    const { fullName, phone, password, role, gramaSewaDivision } = await request.json()

    if (!fullName || !phone || !password || !role) {
      return NextResponse.json(
        { error: 'Full name, phone number, password, and role are required' },
        { status: 400 }
      )
    }

    // Validate phone number format (Sri Lankan format)
    if (!validatePhoneNumber(phone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Use Sri Lankan format like +94771234567' },
        { status: 400 }
      )
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      )
    }

    // Check admin limit
    if (role === 'admin' && !checkAdminLimit()) {
      return NextResponse.json(
        { error: 'Admin registration limit reached. Only 1 admin account is allowed.' },
        { status: 403 }
      )
    }

    // Check phone number usage based on role
    if (!checkPhoneNumberUsage(phone, role)) {
      let errorMessage = 'This phone number is already in use'
      
      if (role === 'farmer') {
        errorMessage = 'This phone number is already registered. Each farmer must have a unique phone number.'
      } else if (role === 'customer') {
        errorMessage = 'This phone number cannot be used for customer registration. Only farmers can register with this number first.'
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create new user
    const newUser: User = {
      id: Date.now().toString(), // In production, use proper ID generation
      fullName,
      phone,
      password: hashedPassword,
      role,
      gramaSewaDivision: (role === 'farmer' || role === 'admin') ? gramaSewaDivision : undefined,
      createdAt: new Date()
    }

    // In production, save to database here
    users.push(newUser)

    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        phone: newUser.phone,
        role: newUser.role,
        gramaSewaDivision: newUser.gramaSewaDivision
      }
    })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}