import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const farmerId = searchParams.get('farmerId');
    
    if (!farmerId) {
      return NextResponse.json(
        { error: 'Farmer ID is required' },
        { status: 400 }
      );
    }

    const equipment = await query(
      `SELECT e.*, u.full_name as farmer_name
       FROM equipment e 
       LEFT JOIN users u ON e.farmer_id = u.id
       WHERE e.farmer_id = ? AND e.status != 'sold' 
       ORDER BY e.created_at DESC`,
      [farmerId]
    );

    return NextResponse.json({
      success: true,
      data: equipment || []
    });

  } catch (error: any) {
    console.error('Error fetching equipment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch equipment' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const equipmentData = await request.json();
    
    // Validate required fields
    if (!equipmentData.farmer_id || !equipmentData.equipment_name || !equipmentData.equipment_type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const sql = `
      INSERT INTO equipment (
        id, farmer_id, equipment_name, equipment_type, brand, model,
        year_manufactured, purchase_date, purchase_value_lkr,
        condition_status, location, serial_number, fuel_type,
        power_rating, capacity, operating_hours, notes,
        status, created_at, updated_at
      ) VALUES (
        UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW()
      )
    `;

    const params = [
      equipmentData.farmer_id,
      equipmentData.equipment_name,
      equipmentData.equipment_type,
      equipmentData.brand || null,
      equipmentData.model || null,
      equipmentData.year_manufactured || null,
      equipmentData.purchase_date || null,
      equipmentData.purchase_value_lkr || null,
      equipmentData.condition_status || 'good',
      equipmentData.location || null,
      equipmentData.serial_number || null,
      equipmentData.fuel_type || null,
      equipmentData.power_rating || null,
      equipmentData.capacity || null,
      equipmentData.operating_hours || 0,
      equipmentData.notes || null
    ];

    const result = await query(sql, params);

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to create equipment record' },
        { status: 500 }
      );
    }

    // Get the created equipment record
    const createdEquipment = await query(
      `SELECT e.*, u.full_name as farmer_name
       FROM equipment e 
       LEFT JOIN users u ON e.farmer_id = u.id
       WHERE e.farmer_id = ? ORDER BY e.created_at DESC LIMIT 1`,
      [equipmentData.farmer_id]
    );

    return NextResponse.json({
      success: true,
      message: 'Equipment added successfully',
      data: createdEquipment?.[0] || null
    });

  } catch (error: any) {
    console.error('Error creating equipment:', error);
    return NextResponse.json(
      { error: 'Failed to create equipment record' },
      { status: 500 }
    );
  }
}