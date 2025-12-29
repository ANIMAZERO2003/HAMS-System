import { NextRequest, NextResponse } from 'next/server'
import { query, getComprehensiveUserReportData } from '@/lib/database'

interface UserData {
  id: string;
  farmer_id: string;
  fullName: string;
  phone: string;
  email: string;
  rating: number;
  subscriptionPlan: string;
  verificationStatus: boolean;
  dateJoined: string;
  accountStatus: boolean;
}

export async function GET(request: NextRequest) {
  try {
    // Simulate authentication check
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.includes('admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const gsd = searchParams.get('gsd')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const farmer = searchParams.get('farmer')

    // Fetch actual sales data from database
    let sql = `
      SELECT
        st.id,
        u.id as farmer_id,
        u.full_name as farmerName,
        u.phone as farmerPhone,
        u.email as farmerEmail,
        gsd.division_number as gsd,
        gsd.division_name as location,
        cu.full_name as customerName,
        cu.phone as customerPhone,
        'Retail Chain' as customerType,
        p.product_name as productName,
        pc.name as productCategory,
        st.quantity,
        st.unit_price_lkr as unitPrice,
        st.total_amount_lkr as totalAmount,
        st.commission_lkr as commission,
        st.net_amount_lkr as netAmount,
        DATE(st.transaction_date) as transactionDate,
        DATE(st.payment_date) as paymentDate,
        st.payment_method as paymentMethod,
        st.payment_status as paymentStatus,
        st.order_status as orderStatus,
        st.delivery_method as deliveryMethod,
        st.invoice_number as invoiceNumber,
        st.transaction_fee_lkr as transactionFee,
        st.transport_cost_lkr as transportCost,
        st.packaging_cost_lkr as packagingCost,
        st.quality_rating as qualityRating,
        st.customer_feedback as customerFeedback,
        st.profit_lkr as profit,
        st.expenses_lkr as expenses,
        st.net_profit_lkr as netProfit,
        st.season,
        st.quality_grade as grade,
        p.organic_certified as organicCertified
      FROM sales_transactions st
      JOIN users u ON st.farmer_id = u.id
      JOIN products p ON st.product_id = p.id
      JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN users cu ON st.customer_id = cu.id
      LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
      WHERE u.is_active = TRUE
    `
    
    const params: any[] = []

    // Filter by GSD
    if (gsd) {
      sql += ' AND gsd.division_number = ?'
      params.push(parseInt(gsd))
    }

    // Filter by farmer name
    if (farmer) {
      sql += ' AND u.full_name LIKE ?'
      params.push(`%${farmer}%`)
    }

    // Filter by date range
    if (dateFrom && dateTo) {
      sql += ' AND DATE(st.transaction_date) BETWEEN ? AND ?'
      params.push(dateFrom, dateTo)
    }

    sql += ' ORDER BY st.transaction_date DESC'

    const salesData = await query(sql, params) as any[]
    let filteredData = salesData || []

    // Get user data for contact information
    const usersData = await getComprehensiveUserReportData('farmer', gsd || undefined, 'active')
    const typedUsersData = usersData as UserData[]
    
    // Create a user lookup map
    const userMap = new Map(typedUsersData.map((user: UserData) => [user.farmer_id, user]))
    
    // Enhance sales data with user contact information
    const enhancedData = filteredData.map((sale: any) => {
      const user = userMap.get(sale.farmer_id)
      return {
        ...sale,
        farmerPhone: sale.farmerPhone || user?.phone || '',
        farmerEmail: sale.farmerEmail || user?.email || '',
        farmerRating: user?.rating || 0,
        farmerSubscription: user?.subscriptionPlan || 'Basic',
        farmerVerified: user?.verificationStatus || false,
        farmerDateJoined: user?.dateJoined || ''
      }
    })

    // Calculate summary statistics
    const summary = {
      totalSales: enhancedData.length,
      totalFarmers: [...new Set(enhancedData.map((sale: any) => sale.farmerName))].length,
      totalRevenue: enhancedData.reduce((sum, sale) => sum + sale.totalAmount, 0),
      totalNetAmount: enhancedData.reduce((sum, sale) => sum + sale.netAmount, 0),
      totalCommission: enhancedData.reduce((sum, sale) => sum + sale.commission, 0),
      totalProfit: enhancedData.reduce((sum, sale) => sum + sale.netProfit, 0),
      totalExpenses: enhancedData.reduce((sum, sale) => sum + sale.expenses, 0),
      averageTransactionValue: Math.round(enhancedData.reduce((sum, sale) => sum + sale.totalAmount, 0) / enhancedData.length),
      averageRating: (enhancedData.reduce((sum, sale) => sum + sale.qualityRating, 0) / enhancedData.length).toFixed(1),
      paidTransactions: enhancedData.filter(sale => sale.paymentStatus === 'Paid').length,
      pendingTransactions: enhancedData.filter(sale => sale.paymentStatus !== 'Paid').length,
      organicProducts: enhancedData.filter(sale => sale.organicCertified).length,
      premiumProducts: enhancedData.filter(sale => sale.grade === 'Premium').length,
      topCustomer: [...new Set(enhancedData.map(sale => sale.customerName))][0] || 'N/A',
      topProduct: enhancedData.sort((a: any, b: any) => b.totalAmount - a.totalAmount)[0]?.productName || 'N/A',
      // User statistics
      verifiedFarmers: enhancedData.filter((sale: any) => sale.farmerVerified).length,
      premiumFarmers: enhancedData.filter((sale: any) => sale.farmerSubscription === 'Premium').length,
      activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
      totalFarmersRegistered: typedUsersData.length
    }

    // Monthly breakdown
    const monthlyBreakdown = enhancedData.reduce((acc: any, sale: any) => {
      const month = sale.transactionDate?.substring(0, 7) // YYYY-MM format
      if (!acc[month]) {
        acc[month] = { count: 0, revenue: 0, profit: 0, farmers: [] }
      }
      acc[month].count += 1
      acc[month].revenue += sale.totalAmount
      acc[month].profit += sale.netProfit
      if (!acc[month].farmers.includes(sale.farmerName)) {
        acc[month].farmers.push(sale.farmerName)
      }
      return acc
    }, {} as Record<string, { count: number; revenue: number; profit: number; farmers: string[] }>)

    // GSD breakdown
    const gsdBreakdown = enhancedData.reduce((acc: any, sale: any) => {
      if (!acc[sale.gsd]) {
        acc[sale.gsd] = {
          count: 0,
          revenue: 0,
          profit: 0,
          farmers: [],
          products: []
        }
      }
      acc[sale.gsd].count += 1
      acc[sale.gsd].revenue += sale.totalAmount
      acc[sale.gsd].profit += sale.netProfit
      if (!acc[sale.gsd].farmers.includes(sale.farmerName)) {
        acc[sale.gsd].farmers.push(sale.farmerName)
      }
      if (!acc[sale.gsd].products.includes(sale.productName)) {
        acc[sale.gsd].products.push(sale.productName)
      }
      return acc
    }, {} as Record<string, { count: number; revenue: number; profit: number; farmers: string[]; products: string[] }>)

    return NextResponse.json({
      success: true,
      data: enhancedData,
      summary,
      monthlyBreakdown,
      gsdBreakdown,
      usersData: typedUsersData,
      metadata: {
        gsdFilter: gsd,
        farmerFilter: farmer,
        dateRange: { from: dateFrom, to: dateTo },
        generatedAt: new Date().toISOString(),
        totalRecords: enhancedData.length,
        userStats: {
          totalFarmers: typedUsersData.length,
          activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
          verifiedFarmers: typedUsersData.filter((user: UserData) => user.verificationStatus).length,
          premiumFarmers: typedUsersData.filter((user: UserData) => user.subscriptionPlan === 'Premium').length
        }
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to generate sales & finance report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
