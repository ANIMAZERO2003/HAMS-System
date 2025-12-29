import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';
import { logHarvestActivity } from '@/lib/activity-logger';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const farmerId = searchParams.get('farmerId');
    const reportType = searchParams.get('reportType');

    if (!farmerId) {
      return NextResponse.json(
        { error: 'Farmer ID is required' },
        { status: 400 }
      );
    }

    if (reportType === 'finance') {
      // Fetch sales data for the farmer
      const salesData: any[] = await query(
        `SELECT * FROM sales_transactions WHERE farmer_id = ?`,
        [farmerId]
      );

      // Calculate financial summary
      const totalRevenue = salesData.reduce((sum: number, sale: any) => sum + sale.total_amount_lkr, 0);
      const totalCommission = salesData.reduce((sum: number, sale: any) => sum + sale.commission_lkr, 0);
      const netIncome = totalRevenue - totalCommission;

      return NextResponse.json({
        success: true,
        data: {
          totalRevenue,
          totalCommission,
          netIncome,
          sales: salesData
        }
      });
    } else {
      console.log('Fetching harvests for farmer:', farmerId);
      
      // Fetch harvests with proper JOINs to get crop and land names
      const harvests = await query(
        `SELECT 
          h.*, 
          c.crop_name, 
          c.variety as crop_variety,
          l.land_title
        FROM harvests h
        LEFT JOIN crops c ON h.crop_id = c.id
        LEFT JOIN lands l ON h.land_id = l.id
        WHERE h.farmer_id = ? 
        ORDER BY h.harvest_date DESC`,
        [farmerId]
      );

      console.log('Fetched harvests:', harvests?.length || 0);
      
      return NextResponse.json({
        success: true,
        data: harvests || []
      });
    }

  } catch (error: any) {
    console.error('Error fetching data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const harvestData = await request.json();
    
    // Validate required fields
    if (!harvestData.farmer_id || !harvestData.crop_id || !harvestData.harvest_date || 
        !harvestData.area_harvested_hectares || !harvestData.total_yield_kg) {
      return NextResponse.json(
        { error: 'Missing required fields: farmer_id, crop_id, harvest_date, area_harvested_hectares, total_yield_kg' },
        { status: 400 }
      );
    }

    console.log('Creating harvest with data:', harvestData);

    // Validate that the crop exists and belongs to the farmer
    const cropCheck = await query(
      'SELECT id, crop_name FROM crops WHERE id = ? AND farmer_id = ?',
      [harvestData.crop_id, harvestData.farmer_id]
    ) as any[];

    if (!cropCheck || cropCheck.length === 0) {
      return NextResponse.json(
        { error: 'Crop not found or does not belong to this farmer' },
        { status: 404 }
      );
    }

    // Calculate yield per hectare
    const yieldPerHectare = parseFloat(harvestData.total_yield_kg) / parseFloat(harvestData.area_harvested_hectares);
    
    // Generate UUID in JavaScript instead of relying on database UUID()
    // This ensures we have the ID available for product creation
    const newHarvestId = crypto.randomUUID();
    console.log('Generated harvest ID:', newHarvestId);
    
    const sql = `
      INSERT INTO harvests (
        id, crop_id, land_id, farmer_id, harvest_date, area_harvested_hectares,
        total_yield_kg, yield_per_hectare, quality, organic_certified,
        market_price_lkr, estimated_value_lkr, harvest_method,
        weather_conditions, notes, status, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', NOW(), NOW()
      )
    `;

    const params = [
      newHarvestId,  // Use the JavaScript-generated UUID
      harvestData.crop_id,
      harvestData.land_id || null,  // Now storing land_id
      harvestData.farmer_id,
      harvestData.harvest_date,
      harvestData.area_harvested_hectares,
      harvestData.total_yield_kg,
      yieldPerHectare,
      harvestData.quality || null,
      harvestData.organic_certified || false,
      harvestData.market_price_lkr || null,
      harvestData.estimated_value_lkr || null,
      harvestData.harvest_method || 'manual',
      harvestData.weather_conditions || null,
      harvestData.notes || null
    ];

    console.log('Executing SQL:', sql);
    console.log('With params:', params);

    const result = await query(sql, params);

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to create harvest record' },
        { status: 500 }
      );
    }

    // Get the created harvest record with crop and land details using the generated ID
    const createdHarvest = await query(`
      SELECT h.*, c.crop_name, c.variety, l.land_title
      FROM harvests h
      LEFT JOIN crops c ON h.crop_id = c.id
      LEFT JOIN lands l ON h.land_id = l.id
      WHERE h.id = ? 
      LIMIT 1
    `, [newHarvestId]) as any[];

    const harvestRecord = createdHarvest?.[0];
    console.log('Created harvest:', harvestRecord);

    // Create marketplace product from harvest
    let productRecord = null;
    
    try {
      // Get crop details to determine category
      const cropDetails = await query(
        'SELECT crop_name, variety FROM crops WHERE id = ?',
        [harvestData.crop_id]
      ) as any[];
      
      const cropName = cropDetails?.[0]?.crop_name || 'Fresh Vegetables';
      const cropVariety = cropDetails?.[0]?.variety;
      
      // Get category ID for the product
      const categoryResult = await query(
        'SELECT id FROM product_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
        [cropName]
      );
      
      const categoryId = categoryResult?.[0]?.id || 2; // Default to second category if not found

      // Create product from harvest - fix the parameter order
      // SQL: id, farmer_id, crop_id, harvest_id, category_id, product_name, variety, description, quality_grade, unit, unit_price_lkr, stock_quantity, harvest_date, organic_certified
      const productSql = `
        INSERT INTO products (
          id, farmer_id, crop_id, harvest_id, category_id, product_name, variety, description,
          quality_grade, unit, unit_price_lkr, stock_quantity, stock_status,
          harvest_date, organic_certified, featured, status, created_at, updated_at
        ) VALUES (
          UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', ?, ?, FALSE, 'active', NOW(), NOW()
        )
      `;

      const productParams = [
        harvestData.farmer_id,     // farmer_id
        harvestData.crop_id,       // crop_id
        newHarvestId,              // harvest_id (FIXED - was incorrectly using crop_id before)
        categoryId,                // category_id
        cropName,                  // product_name
        cropVariety || null,       // variety
        `Harvest from ${harvestData.harvest_date}`,  // description
        (harvestData.quality || 'standard').toLowerCase(),  // quality_grade
        'kg',                      // unit
        harvestData.market_price_lkr || 150,  // unit_price_lkr
        harvestData.total_yield_kg,  // stock_quantity
        harvestData.harvest_date,   // harvest_date
        harvestData.organic_certified || false  // organic_certified
      ];

      console.log('Creating product with params:', productParams);
      await query(productSql, productParams);
      
      // Get the created product
      const createdProduct = await query(
        `SELECT * FROM products WHERE farmer_id = ? AND harvest_id = ? LIMIT 1`,
        [harvestData.farmer_id, newHarvestId]
      ) as any[];
      
      productRecord = createdProduct?.[0] || null;
      
      console.log(`Created marketplace product for harvest ${newHarvestId}`);
    } catch (productError: any) {
      console.warn('Failed to create marketplace product, but harvest was created successfully:', productError?.message || 'Unknown error');
    }

    // Log the activity (don't fail the request if logging fails)
    if (harvestRecord) {
      try {
        await logHarvestActivity(
          harvestData.farmer_id,
          'create',
          harvestRecord,
          harvestRecord.id,
          `Recorded harvest: ${harvestData.total_yield_kg}kg on ${harvestData.harvest_date}`
        );
      } catch (logError: any) {
        console.warn('Activity logging failed, but harvest was created successfully:', logError?.message || 'Unknown error');
      }
    }

    return NextResponse.json({
      success: true,
      message: `Harvest recorded successfully${productRecord ? ' and added to marketplace' : ''}`,
      data: {
        harvest: harvestRecord || null,
        product: productRecord
      }
    });

  } catch (error: any) {
    console.error('Error creating harvest:', error);
    return NextResponse.json(
      { error: 'Failed to create harvest record', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const harvestId = searchParams.get('harvestId');
    const farmerId = searchParams.get('farmerId');
    
    if (!harvestId || !farmerId) {
      return NextResponse.json(
        { error: 'Harvest ID and Farmer ID are required' },
        { status: 400 }
      );
    }

    console.log('Deleting harvest:', harvestId, 'for farmer:', farmerId);
    
    // Delete the harvest record (this will also delete associated products due to cascade or manual cleanup)
    const result = await query(
      'DELETE FROM harvests WHERE id = ? AND farmer_id = ?',
      [harvestId, farmerId]
    );

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to delete harvest record' },
        { status: 500 }
      );
    }

    // Also delete associated products from marketplace
    try {
      await query(
        'DELETE FROM products WHERE harvest_id = ?',
        [harvestId]
      );
    } catch (productError) {
      console.warn('Could not delete associated products:', productError);
    }

    console.log('Harvest deleted successfully');

    return NextResponse.json({
      success: true,
      message: 'Harvest deleted successfully'
    });

  } catch (error: any) {
    console.error('Error deleting harvest:', error);
    return NextResponse.json(
      { error: 'Failed to delete harvest', details: error.message },
      { status: 500 }
    );
  }
}
