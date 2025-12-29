import { NextRequest, NextResponse } from 'next/server'
import { getLandsReportData, getComprehensiveUserReportData } from '@/lib/database'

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
    const farmer = searchParams.get('farmer')

    // Get real data from database
    const landsData = await getLandsReportData(gsd || undefined, farmer || undefined)
    const filteredData = landsData

    // Get user data for contact information
    const usersData = await getComprehensiveUserReportData('farmer', gsd || undefined, 'active')
    const typedUsersData = usersData as UserData[]
    
    // Create a user lookup map
    const userMap = new Map(typedUsersData.map((user: UserData) => [user.farmer_id, user]))
    
    // Enhance lands data with user contact information
    const enhancedData = filteredData.map((land: any) => {
      const user = userMap.get(land.farmer_id)
      return {
        ...land,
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
      totalLands: enhancedData.length,
      totalFarmers: [...new Set(enhancedData.map((land: any) => land.farmerName))].length,
      totalArea: enhancedData.reduce((sum: number, land: any) => sum + (land.totalArea || 0), 0),
      totalCultivatedArea: enhancedData.reduce((sum: number, land: any) => sum + (land.cultivatedArea || 0), 0),
      totalUncultivatedArea: enhancedData.reduce((sum: number, land: any) => sum + (land.uncultivatedArea || 0), 0),
      averageSoilPH: enhancedData.length > 0 ? parseFloat((enhancedData.reduce((sum: number, land: any) => sum + (land.soilPH || 0), 0) / enhancedData.length).toFixed(2)) : 0,
      owned: enhancedData.filter((land: any) => land.ownershipType === 'Owned').length,
      leased: enhancedData.filter((land: any) => land.ownershipType === 'Leased').length,
      inherited: enhancedData.filter((land: any) => land.ownershipType === 'Inherited').length,
      familyOwned: enhancedData.filter((land: any) => land.ownershipType === 'Family Owned').length,
      totalLandValue: enhancedData.reduce((sum: number, land: any) => sum + (land.landValue || 0), 0),
      totalAnnualTax: enhancedData.reduce((sum: number, land: any) => sum + (land.annualTax || 0), 0),
      // User statistics
      verifiedFarmers: enhancedData.filter((land: any) => land.farmerVerified).length,
      premiumFarmers: enhancedData.filter((land: any) => land.farmerSubscription === 'Premium').length,
      activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
      totalFarmersRegistered: typedUsersData.length
    }

    // GSD breakdown
    const gsdBreakdown = enhancedData.reduce((acc: any, land: any) => {
      if (!acc[land.gsd]) {
        acc[land.gsd] = {
          count: 0,
          totalArea: 0,
          totalValue: 0,
          farmers: []
        }
      }
      acc[land.gsd].count += 1
      acc[land.gsd].totalArea += land.totalArea || 0
      acc[land.gsd].totalValue += land.landValue || 0
      acc[land.gsd].farmers.push(land.farmerName)
      return acc
    }, {} as Record<string, { count: number; totalArea: number; totalValue: number; farmers: string[] }>)

    // Ownership breakdown
    const ownershipBreakdown = enhancedData.reduce((acc: any, land: any) => {
      if (!acc[land.ownershipType]) {
        acc[land.ownershipType] = {
          count: 0,
          totalArea: 0,
          lands: []
        }
      }
      acc[land.ownershipType].count += 1
      acc[land.ownershipType].totalArea += land.totalArea || 0
      acc[land.ownershipType].lands.push(land.landTitle)
      return acc
    }, {} as Record<string, { count: number; totalArea: number; lands: string[] }>)

    return NextResponse.json({
      success: true,
      data: enhancedData,
      summary,
      gsdBreakdown,
      ownershipBreakdown,
      usersData: typedUsersData,
      metadata: {
        gsdFilter: gsd,
        farmerFilter: farmer,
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
      error: 'Failed to generate lands report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
