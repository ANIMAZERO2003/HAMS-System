import { NextRequest, NextResponse } from 'next/server'
import { getMarketplaceReportData, getComprehensiveUserReportData } from '@/lib/database'

interface UserData {
  farmer_id: string;
  phone: string;
  email: string;
  rating: number;
  subscriptionPlan: string;
  verificationStatus: boolean;
  dateJoined: string;
  accountStatus: boolean;
  organicCertified: boolean;
}

export async function GET(request: NextRequest) {
  try {
    // Simulate authentication check
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.includes('admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const gsd = searchParams.get('gsd')
    const status = searchParams.get('status')

    // Get real data from database
    const marketplaceData = await getMarketplaceReportData(category || undefined, gsd || undefined, status || undefined)
    const filteredData = marketplaceData

    // Get user data for contact information
    const usersData = await getComprehensiveUserReportData('farmer', gsd || undefined, 'active')
    const typedUsersData = usersData as UserData[]
    
    // Create a user lookup map
    const userMap = new Map(typedUsersData.map((user: UserData) => [user.farmer_id, user]))
    
    // Enhance marketplace data with user contact information
    const enhancedData = filteredData.map((product: any) => {
      const user = userMap.get(product.farmer_id)
      return {
        ...product,
        farmerPhone: user?.phone || product.farmerPhone || '',
        farmerEmail: user?.email || '',
        farmerRating: user?.rating || product.farmerRating || 0,
        farmerSubscription: user?.subscriptionPlan || 'Basic',
        farmerVerified: user?.verificationStatus || false,
        farmerDateJoined: user?.dateJoined || ''
      }
    })

    // Calculate summary statistics
    const summary = {
      totalProducts: enhancedData.length,
      totalFarmers: [...new Set(enhancedData.map((product: any) => product.farmerName))].length,
      totalStockValue: enhancedData.reduce((sum: number, product: any) => sum + (product.totalStockValue || 0), 0),
      averagePrice: enhancedData.length > 0 ? Math.round(enhancedData.reduce((sum: number, product: any) => sum + (product.price || 0), 0) / enhancedData.length) : 0,
      totalSales: enhancedData.reduce((sum: number, product: any) => sum + (product.totalSales || 0), 0),
      totalRevenue: enhancedData.reduce((sum: number, product: any) => sum + (product.totalRevenue || 0), 0),
      averageRating: enhancedData.length > 0 ? parseFloat((enhancedData.reduce((sum: number, product: any) => sum + (product.farmerRating || 0), 0) / enhancedData.length).toFixed(1)) : 0,
      averageConversionRate: enhancedData.length > 0 ? parseFloat((enhancedData.reduce((sum: number, product: any) => sum + (product.conversionRate || 0), 0) / enhancedData.length).toFixed(1)) : 0,
      organicProducts: enhancedData.filter((product: any) => product.organicCertified).length,
      featuredProducts: enhancedData.filter((product: any) => product.featuredProduct).length,
      availableStock: enhancedData.filter((product: any) => product.stockStatus === 'Available').length,
      limitedStock: enhancedData.filter((product: any) => product.stockStatus === 'Limited Stock').length,
      outOfStock: enhancedData.filter((product: any) => product.stockStatus === 'Out of Stock').length,
      totalViews: enhancedData.reduce((sum: number, product: any) => sum + (product.views || 0), 0),
      totalInquiries: enhancedData.reduce((sum: number, product: any) => sum + (product.inquiries || 0), 0),
      averageDeliveryTime: '1-3 days',
      // User statistics
      verifiedFarmers: enhancedData.filter((product: any) => product.farmerVerified).length,
      premiumFarmers: enhancedData.filter((product: any) => product.farmerSubscription === 'Premium').length,
      activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
      totalFarmersRegistered: typedUsersData.length
    }

    // Category breakdown
    const categoryBreakdown = enhancedData.reduce((acc: any, product: any) => {
      if (!acc[product.category]) {
        acc[product.category] = { 
          count: 0, 
          totalStockValue: 0, 
          totalRevenue: 0, 
          totalSales: 0,
          products: [] 
        }
      }
      acc[product.category].count += 1
      acc[product.category].totalStockValue += product.totalStockValue || 0
      acc[product.category].totalRevenue += product.totalRevenue || 0
      acc[product.category].totalSales += product.totalSales || 0
      acc[product.category].products.push(product.productName)
      return acc
    }, {} as Record<string, { 
      count: number; 
      totalStockValue: number; 
      totalRevenue: number; 
      totalSales: number;
      products: string[] 
    }>)

    // GSD breakdown with user statistics
    const gsdBreakdown = enhancedData.reduce((acc: any, product: any) => {
      if (!acc[product.gsd]) {
        acc[product.gsd] = {
          count: 0,
          products: [],
          farmers: [],
          totalValue: 0
        }
      }
      acc[product.gsd].count += 1
      acc[product.gsd].products.push(product.productName)
      acc[product.gsd].farmers.push(product.farmerName)
      acc[product.gsd].totalValue += product.totalStockValue || 0
      return acc
    }, {} as Record<string, { count: number; products: string[]; farmers: string[]; totalValue: number }>)

    return NextResponse.json({
      success: true,
      data: enhancedData,
      summary,
      categoryBreakdown,
      gsdBreakdown,
      usersData: typedUsersData,
      metadata: {
        categoryFilter: category,
        gsdFilter: gsd,
        statusFilter: status,
        generatedAt: new Date().toISOString(),
        totalRecords: enhancedData.length,
        userStats: {
          totalFarmers: typedUsersData.length,
          activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
          verifiedFarmers: typedUsersData.filter((user: UserData) => user.verificationStatus).length,
          premiumFarmers: typedUsersData.filter((user: UserData) => user.subscriptionPlan === 'Premium').length,
          organicCertified: typedUsersData.filter((user: UserData) => user.organicCertified).length
        }
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to generate marketplace report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
