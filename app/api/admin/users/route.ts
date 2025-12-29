import { NextRequest, NextResponse } from 'next/server';
import {
  getAllUsers,
  deleteUser,
  updateUser,
  query
} from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';

    // Build the query with search and pagination
    let sql = `
      SELECT 
        u.id,
        u.full_name,
        u.phone,
        u.role,
        u.farmer_id,
        u.customer_id,
        u.grama_sewa_division_id,
        u.is_active,
        u.is_verified,
        u.phone_verified,
        u.email_verified,
        u.last_login_at,
        u.login_count,
        u.created_at,
        u.updated_at,
        gsd.division_name,
        gsd.district,
        gsd.province
      FROM users u
      LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
      WHERE u.is_active = TRUE
    `;
    
    const params: any[] = [];
    
    // Add role filter
    if (role) {
      sql += ' AND u.role = ?';
      params.push(role);
    }
    
    // Add search filter
    if (search) {
      sql += ' AND (u.full_name LIKE ? OR u.phone LIKE ? OR u.farmer_id LIKE ? OR u.customer_id LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }
    
    // Add pagination
    const offset = (page - 1) * limit;
    sql += ' ORDER BY u.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    // Get total count for pagination
    let countSql = `
      SELECT COUNT(*) as total
      FROM users u
      LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
      WHERE u.is_active = TRUE
    `;
    const countParams: any[] = [];
    
    if (role) {
      countSql += ' AND u.role = ?';
      countParams.push(role);
    }
    
    if (search) {
      countSql += ' AND (u.full_name LIKE ? OR u.phone LIKE ? OR u.farmer_id LIKE ? OR u.customer_id LIKE ?)';
      const searchPattern = `%${search}%`;
      countParams.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }
    
    try {
      const [users, countResult] = await Promise.all([
        query(sql, params),
        query(countSql, countParams)
      ]);
      
      const total = countResult && countResult.length > 0 ? countResult[0].total : 0;
      const totalPages = Math.ceil(total / limit);
      
      return NextResponse.json({
        success: true,
        users: users || [],
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      });
    } catch (dbError: any) {
      console.error('Database query error:', dbError);
      
      // Fallback to simple query if complex query fails
      try {
        let simpleSql = 'SELECT * FROM users WHERE is_active = TRUE';
        const simpleParams: any[] = [];
        
        if (role) {
          simpleSql += ' AND role = ?';
          simpleParams.push(role);
        }
        
        if (search) {
          simpleSql += ' AND (full_name LIKE ? OR phone LIKE ? OR farmer_id LIKE ? OR customer_id LIKE ?)';
          const searchPattern = `%${search}%`;
          simpleParams.push(searchPattern, searchPattern, searchPattern, searchPattern);
        }
        
        simpleSql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        simpleParams.push(limit, offset);
        
        const simpleCountSql = simpleSql.replace('SELECT * FROM users', 'SELECT COUNT(*) as total');
        const simpleCountParams = simpleParams.slice(0, -2); // Remove limit and offset
        
        const [users, countResult] = await Promise.all([
          query(simpleSql, simpleParams),
          query(simpleCountSql, simpleCountParams)
        ]);
        
        const total = countResult && countResult.length > 0 ? countResult[0].total : 0;
        const totalPages = Math.ceil(total / limit);
        
        return NextResponse.json({
          success: true,
          users: users || [],
          pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1
          },
          note: 'Showing basic user data - some features may be limited'
        });
      } catch (fallbackError: any) {
        console.error('Fallback query also failed:', fallbackError);
        return NextResponse.json(
          { error: 'Database connection failed. Please check database setup.' },
          { status: 500 }
        );
      }
    }
    
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    // Soft delete the user
    await deleteUser(userId);
    
    return NextResponse.json({
      success: true,
      message: 'User deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId, updates } = await request.json();
    
    if (!userId || !updates) {
      return NextResponse.json(
        { error: 'User ID and updates are required' },
        { status: 400 }
      );
    }
    
    // Update the user
    await updateUser(userId, updates);
    
    return NextResponse.json({
      success: true,
      message: 'User updated successfully'
    });
    
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}