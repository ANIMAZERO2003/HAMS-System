import { NextRequest, NextResponse } from 'next/server';
import {
  createUser,
  isPhoneUnique,
  validatePhoneNumber,
  hashPassword,
  getAdminCount,
  getUserByPhone,
  getNextCustomerId
} from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const { fullName, phone, password } = await request.json();

    if (!fullName || !phone || !password) {
      return NextResponse.json(
        { error: 'Full name, phone number, and password are required' },
        { status: 400 }
      );
    }

    // Validate phone number format
    if (!validatePhoneNumber(phone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Use Sri Lankan format like +94771234567' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Check if phone number is unique
    if (!(await isPhoneUnique(phone))) {
      return NextResponse.json(
        { error: 'This phone number is already registered' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new customer user
    const newUser = await createUser({
      full_name: fullName,
      phone,
      password_hash: hashedPassword,
      role: 'customer'
    });

    // Check if user creation was successful
    if (!newUser) {
      console.error('Failed to create customer user');
      return NextResponse.json(
        { error: 'Failed to create customer user. Please try again.' },
        { status: 500 }
      );
    }

    // Get the auto-generated customer ID (with fallback)
    const customerId = newUser.customer_id || 'C0';

    return NextResponse.json({
      success: true,
      message: 'Customer registration successful',
      user: {
        id: newUser.id,
        fullName: newUser.full_name,
        phone: newUser.phone,
        role: newUser.role,
        customerId: customerId,
        createdAt: newUser.created_at
      }
    });

  } catch (error) {
    console.error('Customer registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to get next available customer ID (for display purposes)
export async function GET() {
  try {
    const nextCustomerId = await getNextCustomerId();
    
    return NextResponse.json({
      success: true,
      nextCustomerId
    });
  } catch (error) {
    console.error('Error getting next customer ID:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}