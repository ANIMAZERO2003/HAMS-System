import { NextRequest, NextResponse } from 'next/server';
import {
  createUser,
  isPhoneUnique,
  validatePhoneNumber,
  hashPassword,
  getUserByPhone,
  getNextFarmerId,
  getGramaSewaDivisions,
  query
} from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const { 
      fullName, 
      phone, 
      password, 
      gramaSewaDivisionId 
    } = await request.json();

    if (!fullName || !phone || !password || !gramaSewaDivisionId) {
      return NextResponse.json(
        { error: 'Full name, phone number, password, and Grama Sewa Division are required' },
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

    // Validate Grama Sewa Division ID
    const gsdResult = await query(
      'SELECT id FROM grama_sewa_divisions WHERE id = ? AND status = "active"',
      [gramaSewaDivisionId]
    );

    if (gsdResult.length === 0) {
      return NextResponse.json(
        { error: 'Invalid Grama Sewa Division' },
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

    // Create new farmer user
    const newUser = await createUser({
      full_name: fullName,
      phone,
      password_hash: hashedPassword,
      role: 'farmer',
      grama_sewa_division_id: parseInt(gramaSewaDivisionId)
    });

    // Check if user creation was successful
    if (!newUser) {
      console.error('Failed to create farmer user');
      return NextResponse.json(
        { error: 'Failed to create farmer user. Please try again.' },
        { status: 500 }
      );
    }

    // Get the auto-generated farmer ID (with fallback)
    const farmerId = newUser.farmer_id || 'F0';

    return NextResponse.json({
      success: true,
      message: 'Farmer registration successful',
      user: {
        id: newUser.id,
        fullName: newUser.full_name,
        phone: newUser.phone,
        role: newUser.role,
        farmerId: farmerId,
        gramaSewaDivision: newUser.grama_sewa_division_id,
        createdAt: newUser.created_at
      }
    });

  } catch (error) {
    console.error('Farmer registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to get available Grama Sewa Divisions and next farmer ID
export async function GET() {
  try {
    const [gsdList, nextFarmerId] = await Promise.all([
      getGramaSewaDivisions(),
      getNextFarmerId()
    ]);
    
    return NextResponse.json({
      success: true,
      gramaSewaDivisions: gsdList,
      nextFarmerId
    });
  } catch (error) {
    console.error('Error getting farmer registration data:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}