import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';
import { logCropActivity } from '@/lib/activity-logger';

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

    console.log('Fetching crops for farmer:', farmerId);
    
    // Simplified query to get all crops
    const crops = await query(
      `SELECT * FROM crops WHERE farmer_id = ? ORDER BY created_at DESC`,
      [farmerId]
    );

    console.log('Fetched crops:', crops?.length || 0);

    return NextResponse.json({
      success: true,
      data: crops || []
    });

  } catch (error: any) {
    console.error('Error fetching crops:', error);
    return NextResponse.json(
      { error: 'Failed to fetch crops', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cropData = await request.json();
    
    // Validate required fields
    if (!cropData.farmer_id || !cropData.crop_name || !cropData.planted_area_hectares || !cropData.planting_date) {
      return NextResponse.json(
        { error: 'Missing required fields: farmer_id, crop_name, planted_area_hectares, planting_date' },
        { status: 400 }
      );
    }

    console.log('Creating crop with data:', cropData);

    // Get category ID for the crop name (use default if not found)
    let categoryId = 1; // Default to first category
    try {
      const categoryResult = await query(
        'SELECT id FROM crop_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
        [cropData.category || 'Vegetables']
      );
      
      if (categoryResult && categoryResult.length > 0) {
        categoryId = categoryResult[0].id;
      }
    } catch (categoryError) {
      console.warn('Could not find category, using default:', categoryError);
    }

    const sql = `
      INSERT INTO crops (
        id, farmer_id, land_id, category_id, crop_name, variety,
        planted_area_hectares, planting_date, expected_harvest_date,
        current_stage, irrigation_method, organic_certified,
        estimated_yield_kg, health_status, status, notes,
        created_at, updated_at
      ) VALUES (
        UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, NOW(), NOW()
      )
    `;

    const params = [
      cropData.farmer_id,
      cropData.land_id || null,
      categoryId,
      cropData.crop_name,
      cropData.variety || null,
      cropData.planted_area_hectares,
      cropData.planting_date,
      cropData.expected_harvest_date || null,
      cropData.current_stage || 'seed',
      cropData.irrigation_method || null,
      cropData.organic_certified || false,
      cropData.estimated_yield_kg || null,
      cropData.health_status || 'good',
      cropData.notes || null
    ];

    console.log('Executing SQL:', sql);
    console.log('With params:', params);

    const result = await query(sql, params);

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to create crop record' },
        { status: 500 }
      );
    }

    // Get the created crop record
    const createdCrop = await query(
      'SELECT * FROM crops WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 1',
      [cropData.farmer_id]
    ) as any[];

    const cropRecord = createdCrop?.[0];
    console.log('Created crop:', cropRecord || null);

    // Log the activity (don't fail the request if logging fails)
    if (cropRecord) {
      try {
        await logCropActivity(
          cropData.farmer_id,
          'create',
          cropRecord,
          cropRecord.id,
          `Created new crop: ${cropData.crop_name}`
        );
      } catch (logError) {
        console.warn('Activity logging failed, but crop was created successfully:', logError);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Crop added successfully',
      data: cropRecord || null
    });

  } catch (error: any) {
    console.error('Error creating crop:', error);
    return NextResponse.json(
      { error: 'Failed to create crop record', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cropId = searchParams.get('cropId');
    const farmerId = searchParams.get('farmerId');
    
    if (!cropId || !farmerId) {
      return NextResponse.json(
        { error: 'Crop ID and Farmer ID are required' },
        { status: 400 }
      );
    }

    console.log('Deleting crop:', cropId, 'for farmer:', farmerId);
    
    // Delete the crop record
    const result = await query(
      'DELETE FROM crops WHERE id = ? AND farmer_id = ?',
      [cropId, farmerId]
    );

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to delete crop record' },
        { status: 500 }
      );
    }

    console.log('Crop deleted successfully');

    return NextResponse.json({
      success: true,
      message: 'Crop deleted successfully'
    });

  } catch (error: any) {
    console.error('Error deleting crop:', error);
    return NextResponse.json(
      { error: 'Failed to delete crop', details: error.message },
      { status: 500 }
    );
  }
}