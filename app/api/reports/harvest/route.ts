import { NextRequest, NextResponse } from 'next/server'
import { getHarvestReportData, getComprehensiveUserReportData } from '@/lib/database'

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
    const month = searchParams.get('month')
    const crop = searchParams.get('crop')

    // Get real data from database
    const harvestData = await getHarvestReportData(gsd || undefined, month || undefined, crop || undefined)
    const filteredData = harvestData

    // Get user data for contact information
    const usersData = await getComprehensiveUserReportData('farmer', gsd || undefined, 'active')
    const typedUsersData = usersData as UserData[]
    
    // Create a user lookup map
    const userMap = new Map(typedUsersData.map((user: UserData) => [user.farmer_id, user]))
    
    // Enhance harvest data with user contact information
    const enhancedData = filteredData.map((harvest: any) => {
      const user = userMap.get(harvest.farmer_id)
      return {
        ...harvest,
        farmerPhone: user?.phone || '',
        farmerEmail: user?.email || '',
        farmerRating: user?.rating || 0,
        farmerSubscription: user?.subscriptionPlan || 'Basic',
        farmerVerified: user?.verificationStatus || false,
        farmerDateJoined: user?.dateJoined || ''
      }
    })

    // Calculate summary statistics
    const summary = {
      totalHarvests: enhancedData.length,
      totalFarmers: [...new Set(enhancedData.map((harvest: any) => harvest.farmerName))].length,
      totalArea: enhancedData.reduce((sum: number, harvest: any) => sum + (harvest.areaHarvested || 0), 0),
      totalYield: enhancedData.reduce((sum: number, harvest: any) => sum + (harvest.totalYield || 0), 0),
      totalRevenue: enhancedData.reduce((sum: number, harvest: any) => sum + (harvest.actualRevenue || 0), 0),
      totalCosts: enhancedData.reduce((sum: number, harvest: any) => sum + (harvest.totalCosts || 0), 0),
      totalProfit: enhancedData.reduce((sum: number, harvest: any) => sum + (harvest.netProfit || 0), 0),
      averageYield: enhancedData.length > 0 ? Math.round(enhancedData.reduce((sum: number, harvest: any) => sum + (harvest.yieldPerHectare || 0), 0) / enhancedData.length) : 0,
      averageStorageLoss: enhancedData.length > 0 ? parseFloat((enhancedData.reduce((sum: number, harvest: any) => sum + (harvest.storageLoss || 0), 0) / enhancedData.length).toFixed(2)) : 0,
      organicCertified: enhancedData.filter((harvest: any) => harvest.organicCertified).length,
      gradeA: enhancedData.filter((harvest: any) => harvest.quality === 'Grade A' || harvest.quality === 'Premium').length,
      paidStatus: enhancedData.filter((harvest: any) => harvest.paymentStatus === 'Paid').length,
      partialStatus: enhancedData.filter((harvest: any) => harvest.paymentStatus === 'Partial').length,
      // User statistics
      verifiedFarmers: enhancedData.filter((harvest: any) => harvest.farmerVerified).length,
      premiumFarmers: enhancedData.filter((harvest: any) => harvest.farmerSubscription === 'Premium').length,
      activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
      totalFarmersRegistered: typedUsersData.length
    }

    // GSD breakdown
    const gsdBreakdown = enhancedData.reduce((acc: any, harvest: any) => {
      if (!acc[harvest.gsd]) {
        acc[harvest.gsd] = {
          count: 0,
          totalYield: 0,
          totalRevenue: 0,
          farmers: [],
          crops: []
        }
      }
      acc[harvest.gsd].count += 1
      acc[harvest.gsd].totalYield += harvest.totalYield || 0
      acc[harvest.gsd].totalRevenue += harvest.actualRevenue || 0
      acc[harvest.gsd].farmers.push(harvest.farmerName)
      acc[harvest.gsd].crops.push(harvest.cropName)
      return acc
    }, {} as Record<string, { count: number; totalYield: number; totalRevenue: number; farmers: string[]; crops: string[] }>)

    // Crop breakdown
    const cropBreakdown = enhancedData.reduce((acc: any, harvest: any) => {
      if (!acc[harvest.cropName]) {
        acc[harvest.cropName] = {
          count: 0,
          totalYield: 0,
          totalRevenue: 0,
          farmers: []
        }
      }
      acc[harvest.cropName].count += 1
      acc[harvest.cropName].totalYield += harvest.totalYield || 0
      acc[harvest.cropName].totalRevenue += harvest.actualRevenue || 0
      acc[harvest.cropName].farmers.push(harvest.farmerName)
      return acc
    }, {} as Record<string, { count: number; totalYield: number; totalRevenue: number; farmers: string[] }>)

    return NextResponse.json({
      success: true,
      data: enhancedData,
      summary,
      gsdBreakdown,
      cropBreakdown,
      usersData: typedUsersData,
      metadata: {
        gsdFilter: gsd,
        monthFilter: month,
        cropFilter: crop,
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
      error: 'Failed to generate harvest report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
