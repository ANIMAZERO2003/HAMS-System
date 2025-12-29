import { NextRequest, NextResponse } from 'next/server';
import { 
  getUserByPhone, 
  comparePassword, 
  validatePhoneNumber,
  updateUser 
} from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const { phone, password, fullName } = await request.json();

    if (!phone || !password) {
      return NextResponse.json(
        { error: 'Phone number and password are required' },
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

    // Optional: Validate fullName if provided
    if (fullName && (!fullName.trim() || fullName.trim().length < 2)) {
      return NextResponse.json(
        { error: 'Full name must be at least 2 characters' },
        { status: 400 }
      );
    }

    // Find user by phone
    const user = await getUserByPhone(phone);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid phone number or password' },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid phone number or password' },
        { status: 401 }
      );
    }

// Update last login info
    await updateUser(user.id, {
      last_login_at: new Date(),
      login_count: (user.login_count || 0) + 1
    });

    // Create session token (in production, use proper JWT)
    const sessionToken = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

    // Return user data with appropriate ID based on role
    const userData = {
      id: user.id,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
      gramaSewaDivision: user.grama_sewa_division_id,
      // Include role-specific IDs
      farmerId: user.farmer_id,
      customerId: user.customer_id,
    };

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      user: userData,
      token: sessionToken
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}