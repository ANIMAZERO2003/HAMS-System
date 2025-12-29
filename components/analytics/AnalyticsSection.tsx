"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SalesChart } from "@/components/charts/SalesChart"
import { TrendingUp, Users, BarChart3, PieChart } from "lucide-react"

interface AnalyticsSectionProps {
  currentUser: any
  lands: any[]
  crops: any[]
  harvests: any[]
  stats: {
    totalLands: number
    activeCrops: number
    monthlySales: number
    equipmentCount: number
  }
}

export function AnalyticsSection({ currentUser, lands = [], crops = [], harvests = [], stats = { totalLands: 0, activeCrops: 0, monthlySales: 0, equipmentCount: 0 } }: AnalyticsSectionProps) {
  const [viewType, setViewType] = useState<"you" | "other">("you")
  
  // Safe array handling with fallbacks
  const safeLands = Array.isArray(lands) ? lands : []
  const safeCrops = Array.isArray(crops) ? crops : []
  const safeHarvests = Array.isArray(harvests) ? harvests : []
  const safeStats = stats

  // Sample data for "Other" view (all farmers)
  const otherFarmersData = {
    totalFarmers: 127,
    averageYield: 4.2,
    topCrop: "Rice",
    totalHarvest: 12500,
    topRegion: "Central Province"
  }

  // Generate sales chart data from harvests (simulating monthly data)
  const generateSalesChartData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentMonth = new Date().getMonth()
    
    // Calculate total harvest value
    let totalHarvestValue = 0
    safeHarvests.forEach(harvest => {
      const quantity = harvest.quantity || 0
      let pricePerKG = 120
      if (harvest.quality_grade === 'A') pricePerKG = 150
      else if (harvest.quality_grade === 'B') pricePerKG = 120
      else if (harvest.quality_grade === 'C') pricePerKG = 90
      else if (harvest.quality_grade === 'Organic') pricePerKG = 200
      totalHarvestValue += quantity * pricePerKG
    })
    
    // Distribute value across months (recent harvests get more weight)
    return months.map((month, index) => {
      let sales = 0
      if (safeHarvests.length > 0) {
        // Distribute harvest value across months with recent bias
        const harvestMonth = index <= currentMonth ? index : index - 12
        const monthWeight = Math.max(0, 1 - (currentMonth - harvestMonth) / 12)
        sales = Math.round((totalHarvestValue / safeHarvests.length) * monthWeight * 0.3)
      }
      return {
        month,
        sales,
        orders: Math.floor(sales / 5000),
        customers: Math.floor(sales / 10000)
      }
    })
  }

  // Generate crop yield chart data
  const generateYieldChartData = () => {
    const cropData: { [key: string]: number } = {}
    
    safeCrops.forEach(crop => {
      const cropName = crop.name || 'Unknown'
      const estimatedYield = (crop.estimated_yield || 0) * 1000 // Convert tons to kg
      cropData[cropName] = (cropData[cropName] || 0) + estimatedYield
    })
    
    safeHarvests.forEach(harvest => {
      const cropName = harvest.crop_name || 'Unknown'
      cropData[cropName] = (cropData[cropName] || 0) + (harvest.quantity || 0)
    })
    
    return Object.entries(cropData).map(([name, yield_kg]) => ({
      crop: name,
      yield: Math.round(yield_kg),
      value: Math.round(yield_kg * 150)
    }))
  }

  // Generate revenue by crop type
  const generateRevenueByCropData = () => {
    const revenueByCrop: { [key: string]: number } = {}
    
    safeCrops.forEach(crop => {
      const cropName = crop.name || 'Unknown'
      const estimatedYield = (crop.estimated_yield || 0) * 1000
      let pricePerKG = 150
      if (cropName.toLowerCase().includes('rice')) pricePerKG = 120
      else if (cropName.toLowerCase().includes('vegetable') || cropName.toLowerCase().includes('veg')) pricePerKG = 200
      else if (cropName.toLowerCase().includes('fruit') || cropName.toLowerCase().includes('mango') || cropName.toLowerCase().includes('banana')) pricePerKG = 300
      revenueByCrop[cropName] = (revenueByCrop[cropName] || 0) + (estimatedYield * pricePerKG)
    })
    
    safeHarvests.forEach(harvest => {
      const cropName = harvest.crop_name || 'Unknown'
      const quantity = harvest.quantity || 0
      let pricePerKG = 120
      if (harvest.quality_grade === 'A') pricePerKG = 150
      else if (harvest.quality_grade === 'B') pricePerKG = 120
      else if (harvest.quality_grade === 'C') pricePerKG = 90
      else if (harvest.quality_grade === 'Organic') pricePerKG = 200
      revenueByCrop[cropName] = (revenueByCrop[cropName] || 0) + (quantity * pricePerKG)
    })
    
    return Object.entries(revenueByCrop).map(([name, value]) => ({
      name,
      value
    }))
  }

  // Calculate actual crop values and yields
  const calculateCropValues = () => {
    let totalEstimatedValue = 0
    let totalEstimatedYield = 0
    let cropCount = 0
    
    safeCrops.forEach(crop => {
      // Calculate estimated yield in KG
      const estimatedYieldKG = (crop.estimated_yield || 0) * 1000 // Convert tons to kg
      totalEstimatedYield += estimatedYieldKG
      cropCount++
      
      // Estimate crop value based on type and yield
      // Rice: Rs. 120/kg, Vegetables: Rs. 200/kg, Fruits: Rs. 300/kg, Other: Rs. 150/kg
      let pricePerKG = 150
      if (crop.name?.toLowerCase().includes('rice')) pricePerKG = 120
      else if (crop.name?.toLowerCase().includes('vegetable') || crop.name?.toLowerCase().includes('veg')) pricePerKG = 200
      else if (crop.name?.toLowerCase().includes('fruit') || crop.name?.toLowerCase().includes('mango') || crop.name?.toLowerCase().includes('banana')) pricePerKG = 300
      
      totalEstimatedValue += estimatedYieldKG * pricePerKG
    })
    
    return {
      totalEstimatedValue,
      totalEstimatedYield,
      cropCount,
      averageYieldPerCrop: cropCount > 0 ? totalEstimatedYield / cropCount : 0
    }
  }
  
  // Calculate harvest values
  const calculateHarvestValues = () => {
    let totalHarvestValue = 0
    let totalHarvestYield = 0
    let harvestCount = 0
    
    safeHarvests.forEach(harvest => {
      const quantity = harvest.quantity || 0
      totalHarvestYield += quantity
      harvestCount++
      
      // Estimate harvest value based on quality and quantity
      // Grade A: Rs. 150/kg, Grade B: Rs. 120/kg, Grade C: Rs. 90/kg, Organic: Rs. 200/kg
      let pricePerKG = 120
      if (harvest.quality_grade === 'A') pricePerKG = 150
      else if (harvest.quality_grade === 'B') pricePerKG = 120
      else if (harvest.quality_grade === 'C') pricePerKG = 90
      else if (harvest.quality_grade === 'Organic') pricePerKG = 200
      
      totalHarvestValue += quantity * pricePerKG
    })
    
    return {
      totalHarvestValue,
      totalHarvestYield,
      harvestCount,
      averageValuePerHarvest: harvestCount > 0 ? totalHarvestValue / harvestCount : 0
    }
  }
  
  const cropValues = calculateCropValues()
  const harvestValues = calculateHarvestValues()
  
  // Generate chart data
  const salesChartData = generateSalesChartData()
  const yieldChartData = generateYieldChartData()
  const revenueByCropData = generateRevenueByCropData()
  
  // Calculate top crop
  const getTopCrop = () => {
    if (safeCrops.length === 0 && safeHarvests.length === 0) return null
    
    const cropYields: { [key: string]: number } = {}
    safeCrops.forEach(crop => {
      const cropName = crop.name || 'Unknown'
      cropYields[cropName] = (cropYields[cropName] || 0) + ((crop.estimated_yield || 0) * 1000)
    })
    
    safeHarvests.forEach(harvest => {
      const cropName = harvest.crop_name || 'Unknown'
      cropYields[cropName] = (cropYields[cropName] || 0) + (harvest.quantity || 0)
    })
    
    if (Object.keys(cropYields).length === 0) return null
    
    const topCropName = Object.keys(cropYields).reduce((a, b) => cropYields[a] > cropYields[b] ? a : b)
    return {
      name: topCropName,
      yield: cropYields[topCropName]
    }
  }
  
  const topCrop = getTopCrop()
  
  // Personal stats with actual calculations
  const personalStats = {
    totalLands: safeLands.length,
    activeCrops: safeCrops.length,
    monthlySales: safeStats.monthlySales || 0,
    totalCropValue: cropValues.totalEstimatedValue,
    totalHarvestValue: harvestValues.totalHarvestValue,
    topCrop: topCrop,
    cropHealthScore: safeCrops.length > 0 ? Math.min(95, 80 + (safeCrops.filter(c => c.health === 'excellent').length * 5)) : 0,
    yieldEfficiency: safeCrops.length > 0 ? Math.min(90, 70 + (safeCrops.filter(c => c.health === 'good' || c.health === 'excellent').length * 5)) : 0,
    costOptimization: safeLands.length > 0 ? Math.min(85, 60 + (safeLands.length * 5)) : 0,
    sustainabilityIndex: safeCrops.length > 0 || safeHarvests.length > 0 ? Math.min(95, 75 + (safeHarvests.filter(h => h.quality_grade === 'Organic').length * 5)) : 0
  }

  const otherStats = {
    totalFarmers: otherFarmersData.totalFarmers,
    averageYield: otherFarmersData.averageYield,
    totalHarvest: otherFarmersData.totalHarvest,
    totalCropValue: 0, // Add missing property for type consistency
    totalHarvestValue: 0, // Add missing property for type consistency
    topCrop: null, // Add missing property for type consistency
    cropHealthScore: 85,
    yieldEfficiency: 79,
    costOptimization: 72,
    sustainabilityIndex: 81
  }

  const currentStats = viewType === "you" ? personalStats : otherStats

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Farm Analytics & Insights</h2>
        <div className="flex items-center space-x-4">
          <Select value={viewType} onValueChange={(value: "you" | "other") => setViewType(value)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="you">
                <div className="flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Your Analytics
                </div>
              </SelectItem>
              <SelectItem value="other">
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-2" />
                  Other Farmers
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-6">
        {viewType === "you" ? (
          <>
            {/* Personal Analytics Header */}
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center">
                  <BarChart3 className="h-5 w-5 text-green-600 mr-3" />
                  <h3 className="text-lg font-semibold text-green-800">
                    Your Personal Farm Analytics
                  </h3>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  Comprehensive insights into your farming performance and productivity
                </p>
              </CardContent>
            </Card>

            {/* Personal Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SalesChart type="line" title="Your Monthly Sales Performance" data={salesChartData} />
              <SalesChart type="bar" title="Your Crop Yield Analysis" data={yieldChartData.length > 0 ? yieldChartData.map(d => ({ month: d.crop, sales: d.yield, orders: d.value })) : salesChartData.slice(0, 6)} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SalesChart type="pie" title="Your Revenue by Crop Type" data={revenueByCropData.length > 0 ? revenueByCropData.map(d => ({ month: d.name, sales: d.value })) : []} />
              <Card>
                <CardHeader>
                  <CardTitle>Your Key Performance Indicators</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Crop Value Section */}
                    {currentStats.totalCropValue > 0 && (
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-400">
                        <div>
                          <span className="font-medium">Total Crop Value</span>
                          <p className="text-xs text-green-600">Estimated market value</p>
                        </div>
                        <span className="text-green-600 font-bold">Rs. {currentStats.totalCropValue.toLocaleString()}</span>
                      </div>
                    )}
                    
                    {/* Harvest Value Section */}
                    {currentStats.totalHarvestValue > 0 && (
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-l-4 border-blue-400">
                        <div>
                          <span className="font-medium">Total Harvest Value</span>
                          <p className="text-xs text-blue-600">Recorded harvests value</p>
                        </div>
                        <span className="text-blue-600 font-bold">Rs. {currentStats.totalHarvestValue.toLocaleString()}</span>
                      </div>
                    )}
                    
                    {/* Top Crop Section */}
                    {currentStats.topCrop && (
                      <div className="flex justify-between items-center p-3 bg-yellow-50 rounded border-l-4 border-yellow-400">
                        <div>
                          <span className="font-medium">Top Crop</span>
                          <p className="text-xs text-yellow-600">{currentStats.topCrop.name}</p>
                        </div>
                        <span className="text-yellow-600 font-bold">{currentStats.topCrop.yield.toLocaleString()} kg</span>
                      </div>
                    )}
                    
                    {/* Performance Metrics */}
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                      <span className="font-medium">Crop Health Score</span>
                      <span className="text-green-600 font-bold">{currentStats.cropHealthScore}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                      <span className="font-medium">Yield Efficiency</span>
                      <span className="text-blue-600 font-bold">{currentStats.yieldEfficiency}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                      <span className="font-medium">Cost Optimization</span>
                      <span className="text-yellow-600 font-bold">{currentStats.costOptimization}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded">
                      <span className="font-medium">Sustainability Index</span>
                      <span className="text-purple-600 font-bold">{currentStats.sustainabilityIndex}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <>
            {/* Other Farmers Analytics Header */}
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-blue-600 mr-3" />
                  <h3 className="text-lg font-semibold text-blue-800">
                    All Farmers Analytics
                  </h3>
                </div>
                <p className="text-sm text-blue-700 mt-1">
                  Harvest, crops, and analytics data from all registered farmers
                </p>
              </CardContent>
            </Card>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Farmers</p>
                      <p className="text-3xl font-bold text-gray-900">{otherStats.totalFarmers}</p>
                    </div>
                    <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Avg Yield (tons)</p>
                      <p className="text-3xl font-bold text-gray-900">{otherStats.averageYield}</p>
                    </div>
                    <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Harvest (tons)</p>
                      <p className="text-3xl font-bold text-gray-900">{otherStats.totalHarvest.toLocaleString()}</p>
                    </div>
                    <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <PieChart className="h-6 w-6 text-yellow-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Top Crop</p>
                      <p className="text-3xl font-bold text-gray-900 text-lg">Rice</p>
                    </div>
                    <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <BarChart3 className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Other Farmers Analytics Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SalesChart type="line" title="All Farmers - Monthly Sales Performance" data={salesChartData} />
              <SalesChart type="bar" title="All Farmers - Crop Yield Comparison" data={yieldChartData.length > 0 ? yieldChartData.map(d => ({ month: d.crop, sales: d.yield, orders: d.value })) : salesChartData.slice(0, 6)} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SalesChart type="pie" title="All Farmers - Revenue Distribution by Crop" data={revenueByCropData.length > 0 ? revenueByCropData.map(d => ({ month: d.name, sales: d.value })) : []} />
              <Card>
                <CardHeader>
                  <CardTitle>Industry Average KPIs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                      <span className="font-medium">Average Crop Health Score</span>
                      <span className="text-green-600 font-bold">{currentStats.cropHealthScore}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                      <span className="font-medium">Average Yield Efficiency</span>
                      <span className="text-blue-600 font-bold">{currentStats.yieldEfficiency}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                      <span className="font-medium">Average Cost Optimization</span>
                      <span className="text-yellow-600 font-bold">{currentStats.costOptimization}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded">
                      <span className="font-medium">Average Sustainability Index</span>
                      <span className="text-purple-600 font-bold">{currentStats.sustainabilityIndex}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Performing Farmers */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Farmers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Wijesinghe Farm</p>
                      <p className="text-sm text-gray-600">Kandy District • Rice & Vegetables</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">95%</p>
                      <p className="text-xs text-gray-500">Overall Score</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Fernando Estate</p>
                      <p className="text-sm text-gray-600">Central Province • Tea & Spices</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-600">92%</p>
                      <p className="text-xs text-gray-500">Overall Score</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Silva Organic Farm</p>
                      <p className="text-sm text-gray-600">Western Province • Organic Vegetables</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-purple-600">89%</p>
                      <p className="text-xs text-gray-500">Overall Score</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}