import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const farmerId = searchParams.get('farmerId');
    const section = searchParams.get('section'); // 'crop', 'harvest', 'land'
    const limit = parseInt(searchParams.get('limit') || '20');
    
    if (!farmerId) {
      return NextResponse.json(
        { error: 'Farmer ID is required' },
        { status: 400 }
      );
    }

    console.log('Fetching activities for farmer:', farmerId, 'section:', section);

    let sql = `
      SELECT 
        al.*,
        u.full_name as user_name,
        u.farmer_id
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE al.user_id = ?
    `;
    
    const params = [farmerId];
    
    // Filter by section if specified
    if (section) {
      switch (section.toLowerCase()) {
        case 'crop':
          sql += ` AND (al.table_name = 'crops' OR al.description LIKE '%crop%' OR al.action LIKE '%crop%')`;
          break;
        case 'harvest':
          sql += ` AND (al.table_name = 'harvests' OR al.description LIKE '%harvest%' OR al.action LIKE '%harvest%')`;
          break;
        case 'land':
          sql += ` AND (al.table_name = 'lands' OR al.description LIKE '%land%' OR al.action LIKE '%land%')`;
          break;
      }
    }
    
    sql += ` ORDER BY al.created_at DESC LIMIT ?`;
    params.push(limit.toString());

    const activities = await query(sql, params);

    // If activities is null (table doesn't exist), return empty array
    const activitiesList = activities || [];
    console.log('Fetched activities:', activitiesList?.length || 0);

    return NextResponse.json({
      success: true,
      data: activitiesList
    });

  } catch (error: any) {
    console.error('Error fetching activities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch activities', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const activityData = await request.json();
    
    // Validate required fields
    if (!activityData.user_id || !activityData.action) {
      return NextResponse.json(
        { error: 'Missing required fields: user_id and action' },
        { status: 400 }
      );
    }

    console.log('Creating activity log:', activityData);

    const sql = `
      INSERT INTO audit_logs (
        id, user_id, action, table_name, record_id, 
        old_values, new_values, ip_address, user_agent,
        severity, description, created_at
      ) VALUES (
        UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW()
      )
    `;

    const params = [
      activityData.user_id,
      activityData.action,
      activityData.table_name || null,
      activityData.record_id || null,
      activityData.old_values ? JSON.stringify(activityData.old_values) : null,
      activityData.new_values ? JSON.stringify(activityData.new_values) : null,
      activityData.ip_address || null,
      activityData.user_agent || null,
      activityData.severity || 'info',
      activityData.description || null
    ];

    const result = await query(sql, params);

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to create activity log' },
        { status: 500 }
      );
    }

    // Get the created activity log
    const createdActivity = await query(
      'SELECT * FROM audit_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [activityData.user_id]
    );

    console.log('Created activity:', createdActivity?.[0] || null);

    return NextResponse.json({
      success: true,
      message: 'Activity logged successfully',
      data: createdActivity?.[0] || null
    });

  } catch (error: any) {
    console.error('Error creating activity log:', error);
    return NextResponse.json(
      { error: 'Failed to create activity log', details: error.message },
      { status: 500 }
    );
  }
}