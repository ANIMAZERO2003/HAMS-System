import { NextRequest, NextResponse } from 'next/server'
import { getEquipmentReportData, getComprehensiveUserReportData } from '@/lib/database'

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
    const category = searchParams.get('category')
    const status = searchParams.get('status')

    // Get real data from database
    const equipmentData = await getEquipmentReportData(gsd || undefined, category || undefined, status || undefined)
    const filteredData = equipmentData

    // Get user data for contact information
    const usersData = await getComprehensiveUserReportData('farmer', gsd || undefined, 'active')
    const typedUsersData = usersData as UserData[]
    
    // Create a user lookup map
    const userMap = new Map(typedUsersData.map((user: UserData) => [user.farmer_id, user]))
    
    // Enhance equipment data with user contact information
    const enhancedData = filteredData.map((equipment: any) => {
      const user = userMap.get(equipment.farmer_id)
      return {
        ...equipment,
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
      totalEquipment: enhancedData.length,
      totalFarmers: [...new Set(enhancedData.map((equipment: any) => equipment.farmerName))].length,
      totalValue: enhancedData.reduce((sum: number, equipment: any) => sum + (equipment.currentValue || 0), 0),
      totalPurchaseValue: enhancedData.reduce((sum: number, equipment: any) => sum + (equipment.purchasePrice || 0), 0),
      averageEfficiency: enhancedData.length > 0 ? Math.round(enhancedData.reduce((sum: number, equipment: any) => sum + (equipment.efficiency || 0), 0) / enhancedData.length) : 0,
      inUse: enhancedData.filter((equipment: any) => equipment.status === 'In Use').length,
      needsRepair: enhancedData.filter((equipment: any) => equipment.status === 'Needs Repair').length,
      sharedEquipment: enhancedData.filter((equipment: any) => equipment.sharedWithOthers).length,
      withWarranty: enhancedData.filter((equipment: any) => equipment.warranty === 'Active').length,
      withInsurance: enhancedData.filter((equipment: any) => equipment.insurance === 'Active').length,
      totalRepairCost: enhancedData.reduce((sum: number, equipment: any) => sum + (equipment.repairCost || 0), 0),
      highMaintenance: enhancedData.filter((equipment: any) => equipment.repairs > 2).length,
      categories: [...new Set(enhancedData.map((equipment: any) => equipment.category))].length,
      averageAge: enhancedData.length > 0 ? Math.round(enhancedData.reduce((sum: number, equipment: any) => {
        const age = new Date().getFullYear() - new Date(equipment.purchaseDate).getFullYear()
        return sum + age
      }, 0) / enhancedData.length) : 0,
      // User statistics
      verifiedFarmers: enhancedData.filter((equipment: any) => equipment.farmerVerified).length,
      premiumFarmers: enhancedData.filter((equipment: any) => equipment.farmerSubscription === 'Premium').length,
      activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
      totalFarmersRegistered: typedUsersData.length
    }

    // Category breakdown
    const categoryBreakdown = enhancedData.reduce((acc: any, equipment: any) => {
      if (!acc[equipment.category]) {
        acc[equipment.category] = { count: 0, value: 0, items: [], farmers: [] }
      }
      acc[equipment.category].count += 1
      acc[equipment.category].value += equipment.currentValue || 0
      acc[equipment.category].items.push(equipment.equipmentName)
      acc[equipment.category].farmers.push(equipment.farmerName)
      return acc
    }, {} as Record<string, { count: number; value: number; items: string[]; farmers: string[] }>)

    // GSD breakdown
    const gsdBreakdown = enhancedData.reduce((acc: any, equipment: any) => {
      if (!acc[equipment.gsd]) {
        acc[equipment.gsd] = {
          count: 0,
          totalValue: 0,
          farmers: [],
          items: []
        }
      }
      acc[equipment.gsd].count += 1
      acc[equipment.gsd].totalValue += equipment.currentValue || 0
      acc[equipment.gsd].farmers.push(equipment.farmerName)
      acc[equipment.gsd].items.push(equipment.equipmentName)
      return acc
    }, {} as Record<string, { count: number; totalValue: number; farmers: string[]; items: string[] }>)

    return NextResponse.json({
      success: true,
      data: enhancedData,
      summary,
      categoryBreakdown,
      gsdBreakdown,
      usersData: typedUsersData,
      metadata: {
        gsdFilter: gsd,
        categoryFilter: category,
        statusFilter: status,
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
      error: 'Failed to generate equipment report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
