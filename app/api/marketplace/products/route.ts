import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

interface HarvestProduct {
  id: string
  farmerId: string
  farmerName: string
  farmerPhone: string
  farmerLocation: string
  productName: string
  productCategory: string
  variety?: string
  quantity: number
  unit: string
  unitPrice: number
  totalPrice?: number
  qualityGrade: 'A' | 'B' | 'C' | 'Organic'
  harvestDate: string
  description?: string
  images?: string[]
  organicCertified: boolean
  inStock: boolean
  featured: boolean
  gsdLocation: string
  farmerRating: number
  farmerReviews: number
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const gsdLocation = searchParams.get('gsd')
    const farmerId = searchParams.get('farmerId')
    const organicOnly = searchParams.get('organic') === 'true'
    const featuredOnly = searchParams.get('featured') === 'true'

    // Build the SQL query to fetch products from database
    let sql = `
      SELECT
        p.id,
        u.id as farmerId,
        u.full_name as farmerName,
        u.phone as farmerPhone,
        gsd.division_number as gsdLocation,
        p.product_name as productName,
        pc.name as productCategory,
        p.variety,
        p.stock_quantity as quantity,
        p.unit,
        p.unit_price_lkr as unitPrice,
        p.quality_grade as qualityGrade,
        p.harvest_date as harvestDate,
        p.description,
        p.organic_certified as organicCertified,
        p.stock_status as inStock,
        p.featured,
        COALESCE(AVG(fr.rating), 4.5) as farmerRating,
        COUNT(fr.id) as farmerReviews
      FROM products p
      JOIN users u ON p.farmer_id = u.id
      LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN farmer_ratings fr ON u.id = fr.farmer_id
      WHERE p.status = 'active' AND u.is_active = TRUE
    `;

    const params: any[] = [];

    // Filter by category
    if (category && category !== 'all') {
      sql += ' AND LOWER(pc.name) = LOWER(?)';
      params.push(category);
    }

    // Filter by GSD location
    if (gsdLocation && gsdLocation !== 'all') {
      if (gsdLocation.startsWith('gsd-')) {
        const gsdNumber = gsdLocation.replace('gsd-', '');
        sql += ' AND gsd.division_number = ?';
        params.push(parseInt(gsdNumber));
      }
    }

    // Filter by farmer
    if (farmerId) {
      sql += ' AND u.id = ?';
      params.push(farmerId);
    }

    // Filter organic only
    if (organicOnly) {
      sql += ' AND p.organic_certified = TRUE';
    }

    // Filter featured only
    if (featuredOnly) {
      sql += ' AND p.featured = TRUE';
    }

    // Filter in stock only
    sql += ' AND p.stock_quantity > 0 AND p.stock_status IN ("in_stock", "limited_stock")';

    sql += ' GROUP BY p.id ORDER BY p.featured DESC, farmerRating DESC';

    let products = await query(sql, params) as any[];

    // If no products found, try to create products from harvests
    if (!products || products.length === 0) {
      console.log('No products found in marketplace, checking harvests...');
      
      // Get harvests that could be converted to products
      const harvests = await query(`
        SELECT
          h.id as harvest_id,
          h.crop_id,
          h.farmer_id,
          h.total_yield_kg,
          h.harvest_date,
          h.quality,
          h.organic_certified,
          c.crop_name,
          c.variety,
          u.full_name as farmerName,
          u.phone as farmerPhone,
          gsd.division_number as gsdLocation
        FROM harvests h
        JOIN crops c ON h.crop_id = c.id
        JOIN users u ON h.farmer_id = u.id
        LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
        WHERE h.status = 'completed' AND u.is_active = TRUE AND h.total_yield_kg > 0
        ORDER BY h.harvest_date DESC
        LIMIT 20
      `) as any[];

      if (harvests && harvests.length > 0) {
        console.log(`Found ${harvests.length} harvests, creating products...`);
        
        // Create products from harvests
        for (const harvest of harvests) {
          try {
            // Check if product already exists for this harvest
            const existingProduct = await query(
              'SELECT id FROM products WHERE crop_id = ? AND harvest_date = ?',
              [harvest.crop_id, harvest.harvest_date]
            ) as any[];

            if (!existingProduct || existingProduct.length === 0) {
              // Get category ID for the product
              const categoryResult = await query(
                'SELECT id FROM product_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
                [harvest.crop_name || 'Fresh Vegetables']
              );
              
              const categoryId = categoryResult?.[0]?.id || 2; // Default to second category if not found

              // Create product from harvest
              const productSql = `
                INSERT INTO products (
                  id, farmer_id, crop_id, harvest_id, category_id, product_name, variety, description,
                  quality_grade, unit, unit_price_lkr, stock_quantity, stock_status,
                  harvest_date, organic_certified, featured, status, created_at, updated_at
                ) VALUES (
                  UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', ?, ?, FALSE, 'active', NOW(), NOW()
                )
              `;

              const productParams = [
                harvest.farmer_id,
                harvest.crop_id,
                harvest.harvest_id,  // Include the harvest_id
                categoryId,
                harvest.crop_name,
                harvest.variety || null,
                `Harvest from ${harvest.harvest_date}`,
                (harvest.quality || 'standard').toLowerCase(),
                'kg',
                150, // Default price
                harvest.total_yield_kg,
                harvest.harvest_date,
                harvest.organic_certified || false
              ];

              await query(productSql, productParams);
              console.log(`Created product for harvest ${harvest.harvest_id}`);
            }
          } catch (error) {
            console.error('Error creating product from harvest:', error);
          }
        }

        // Re-fetch products after creation
        products = await query(sql, params) as any[];
      }
    }

    // Transform database results to match interface
    const transformedProducts: HarvestProduct[] = (products || []).map(product => ({
      id: product.id,
      farmerId: product.farmerId,
      farmerName: product.farmerName,
      farmerPhone: product.farmerPhone,
      farmerLocation: `GSD ${product.gsdLocation}`,
      productName: product.productName,
      productCategory: product.productCategory,
      variety: product.variety,
      quantity: parseFloat(product.quantity) || 0,
      unit: product.unit,
      unitPrice: parseFloat(product.unitPrice) || 0,
      qualityGrade: (product.qualityGrade || 'standard').toUpperCase() as 'A' | 'B' | 'C' | 'Organic',
      harvestDate: product.harvestDate,
      description: product.description,
      organicCertified: product.organicCertified || false,
      inStock: product.inStock === 'in_stock' || product.inStock === 'limited_stock',
      featured: product.featured || false,
      gsdLocation: `GSD ${product.gsdLocation}`,
      farmerRating: parseFloat(product.farmerRating) || 4.5,
      farmerReviews: parseInt(product.farmerReviews) || 0
    }));

    return NextResponse.json({
      success: true,
      data: transformedProducts,
      total: transformedProducts.length
    });

  } catch (error: any) {
    console.error('Error fetching harvest products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch harvest products' },
      { status: 500 }
    );
  }
}

// Add product to marketplace (for farmers)
export async function POST(request: NextRequest) {
  try {
    const productData = await request.json()

    // Validate required fields
    if (!productData.farmerId || !productData.productName || !productData.quantity || !productData.unitPrice) {
      return NextResponse.json(
        { error: 'Missing required product data' },
        { status: 400 }
      )
    }

    // Get category ID for the product
    const categoryResult = await query(
      'SELECT id FROM product_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
      [productData.productCategory || 'Fresh Vegetables']
    );
    
    const categoryId = categoryResult?.[0]?.id || 2; // Default to second category if not found

    const sql = `
      INSERT INTO products (
        id, farmer_id, category_id, product_name, variety, description,
        quality_grade, unit, unit_price_lkr, stock_quantity, stock_status,
        harvest_date, organic_certified, featured, status, created_at, updated_at
      ) VALUES (
        UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', ?, ?, FALSE, 'active', NOW(), NOW()
      )
    `;

    const params = [
      productData.farmerId,
      categoryId,
      productData.productName,
      productData.variety || null,
      productData.description || null,
      (productData.qualityGrade || 'standard').toLowerCase(),
      productData.unit || 'kg',
      productData.unitPrice,
      productData.quantity,
      productData.harvest_date || null,
      productData.organicCertified || false
    ];

    const result = await query(sql, params);

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to create product record' },
        { status: 500 }
      );
    }

    // Get the created product record
    const createdProduct = await query(
      `SELECT p.*, u.full_name as farmerName, pc.name as productCategory
       FROM products p
       JOIN users u ON p.farmer_id = u.id
       LEFT JOIN product_categories pc ON p.category_id = pc.id
       WHERE p.farmer_id = ? ORDER BY p.created_at DESC LIMIT 1`,
      [productData.farmerId]
    );

    return NextResponse.json({
      success: true,
      message: 'Product added to marketplace successfully',
      data: createdProduct?.[0] || null
    });

  } catch (error: any) {
    console.error('Error adding product to marketplace:', error);
    return NextResponse.json(
      { error: 'Failed to add product to marketplace' },
      { status: 500 }
    );
  }
}