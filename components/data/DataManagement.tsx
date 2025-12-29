"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Download, 
  Upload, 
  FileText, 
  Database, 
  CheckCircle, 
  AlertCircle, 
  Loader,
  Filter,
  Search,
  Calendar,
  MapPin,
  Leaf,
  Users,
  DollarSign,
  Settings
} from "lucide-react"

export function DataManagement() {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [exportFormat, setExportFormat] = useState("csv")
  const [exportData, setExportData] = useState({
    lands: true,
    crops: true,
    harvests: true,
    sales: true,
    equipment: true,
    weather: false,
    analytics: true
  })
  const [dateRange, setDateRange] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterLocation, setFilterLocation] = useState("all")

  const exportDataToFormat = async () => {
    setIsExporting(true)
    
    try {
      // Simulate data preparation
      const data = {
        lands: exportData.lands ? generateSampleData("lands") : null,
        crops: exportData.crops ? generateSampleData("crops") : null,
        harvests: exportData.harvests ? generateSampleData("harvests") : null,
        sales: exportData.sales ? generateSampleData("sales") : null,
        equipment: exportData.equipment ? generateSampleData("equipment") : null,
        weather: exportData.weather ? generateSampleData("weather") : null,
        analytics: exportData.analytics ? generateSampleData("analytics") : null
      }

      // Remove null values
      const filteredData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== null)
      )

      let content = ""
      let filename = ""
      let mimeType = ""

      if (exportFormat === "csv") {
        content = convertToCSV(filteredData)
        filename = `hams-export-${new Date().toISOString().split('T')[0]}.csv`
        mimeType = "text/csv"
      } else if (exportFormat === "json") {
        content = JSON.stringify(filteredData, null, 2)
        filename = `hams-export-${new Date().toISOString().split('T')[0]}.json`
        mimeType = "application/json"
      } else if (exportFormat === "xlsx") {
        // For Excel, we'd need a library like xlsx
        content = "Excel export would be generated here"
        filename = `hams-export-${new Date().toISOString().split('T')[0]}.xlsx`
        mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      }

      // Create and download file
      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
    }
  }

  const generateSampleData = (type: string) => {
    const samples = {
      lands: [
        { id: 1, name: "Main Rice Field", size: 2.5, type: "paddy", location: "GSD 45", soil: "clay-loam", coordinates: "7.2906° N, 80.6337° E" },
        { id: 2, name: "Vegetable Plot", size: 1.2, type: "vegetable", location: "GSD 67", soil: "red-earth", coordinates: "7.2679° N, 80.5940° E" }
      ],
      crops: [
        { id: 1, name: "Basmati Rice", variety: "Premium", land: "Main Rice Field", planted: "2024-01-15", health: "excellent", stage: "Flowering" },
        { id: 2, name: "Tomatoes", variety: "Cherry", land: "Vegetable Plot", planted: "2024-02-01", health: "good", stage: "Fruiting" }
      ],
      harvests: [
        { id: 1, crop: "Basmati Rice", date: "2024-04-15", quantity: 875, unit: "kg", quality: "A", land: "Main Rice Field" },
        { id: 2, crop: "Tomatoes", date: "2024-04-01", quantity: 420, unit: "kg", quality: "A", land: "Vegetable Plot" }
      ],
      sales: [
        { id: 1, product: "Basmati Rice", customer: "ABC Market", date: "2024-04-16", quantity: 500, price: 180, total: 90000 },
        { id: 2, product: "Tomatoes", customer: "Fresh Foods Ltd", date: "2024-04-02", quantity: 200, price: 250, total: 50000 }
      ],
      equipment: [
        { id: 1, name: "Tractor", type: "machinery", model: "Massey Ferguson", purchase_date: "2023-01-15", value: 2500000, status: "active" },
        { id: 2, name: "Irrigation System", type: "irrigation", model: "Drip Master", purchase_date: "2023-03-20", value: 450000, status: "active" }
      ],
      weather: [
        { date: "2024-04-15", temperature: 28, humidity: 75, rainfall: 0, condition: "Sunny" },
        { date: "2024-04-16", temperature: 26, humidity: 80, rainfall: 5, condition: "Partly Cloudy" }
      ],
      analytics: [
        { month: "2024-01", revenue: 45000, yield: 3.2, efficiency: 85 },
        { month: "2024-02", revenue: 52000, yield: 3.8, efficiency: 88 },
        { month: "2024-03", revenue: 48000, yield: 3.5, efficiency: 87 }
      ]
    }
    return samples[type as keyof typeof samples] || []
  }

  const convertToCSV = (data: any) => {
    const csvRows: string[] = []
    
    Object.entries(data).forEach(([tableName, records]: [string, any]) => {
      if (records && records.length > 0) {
        csvRows.push(`\n--- ${tableName.toUpperCase()} ---`)
        
        // Headers
        const headers = Object.keys(records[0])
        csvRows.push(headers.join(','))
        
        // Data rows
        records.forEach((record: any) => {
          const values = headers.map(header => {
            const value = record[header]
            return typeof value === 'string' ? `"${value}"` : value
          })
          csvRows.push(values.join(','))
        })
      }
    })
    
    return csvRows.join('\n')
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    
    try {
      const text = await file.text()
      
      if (file.name.endsWith('.csv')) {
        console.log("CSV Import:", text)
      } else if (file.name.endsWith('.json')) {
        const data = JSON.parse(text)
        console.log("JSON Import:", data)
      }
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000))
      
    } catch (error) {
      console.error("Import failed:", error)
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Database className="h-5 w-5 mr-2" />
            Data Management Center
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="export" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="export">Export Data</TabsTrigger>
              <TabsTrigger value="import">Import Data</TabsTrigger>
            </TabsList>
            
            <TabsContent value="export" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Export Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Export Format</Label>
                      <Select value={exportFormat} onValueChange={setExportFormat}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="csv">CSV (Spreadsheet)</SelectItem>
                          <SelectItem value="json">JSON (Data)</SelectItem>
                          <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Date Range</Label>
                      <Select value={dateRange} onValueChange={setDateRange}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Time</SelectItem>
                          <SelectItem value="month">This Month</SelectItem>
                          <SelectItem value="quarter">This Quarter</SelectItem>
                          <SelectItem value="year">This Year</SelectItem>
                          <SelectItem value="custom">Custom Range</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Filter by Location</Label>
                      <Select value={filterLocation} onValueChange={setFilterLocation}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Locations</SelectItem>
                          <SelectItem value="gsd45">GSD 45</SelectItem>
                          <SelectItem value="gsd67">GSD 67</SelectItem>
                          <SelectItem value="gsd89">GSD 89</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Data Tables to Export</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(exportData).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {key === 'lands' && <MapPin className="h-4 w-4 text-blue-600" />}
                          {key === 'crops' && <Leaf className="h-4 w-4 text-green-600" />}
                          {key === 'harvests' && <FileText className="h-4 w-4 text-orange-600" />}
                          {key === 'sales' && <DollarSign className="h-4 w-4 text-yellow-600" />}
                          {key === 'equipment' && <Settings className="h-4 w-4 text-purple-600" />}
                          {key === 'weather' && <Calendar className="h-4 w-4 text-blue-400" />}
                          {key === 'analytics' && <Database className="h-4 w-4 text-indigo-600" />}
                          <span className="text-sm font-medium capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setExportData(prev => ({ ...prev, [key]: e.target.checked }))}
                          className="rounded"
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={exportDataToFormat}
                  disabled={isExporting || !Object.values(exportData).some(v => v)}
                  className="min-w-32"
                >
                  {isExporting ? (
                    <>
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Export Data
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="import" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Import Data</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <div className="space-y-2">
                      <p className="text-lg font-medium">Drop your data file here</p>
                      <p className="text-sm text-gray-600">Supports CSV, JSON, and XLSX formats</p>
                      <Input
                        type="file"
                        accept=".csv,.json,.xlsx"
                        onChange={handleImport}
                        className="mt-4"
                        disabled={isImporting}
                      />
                    </div>
                  </div>

                  {isImporting && (
                    <div className="flex items-center justify-center p-4 bg-blue-50 rounded-lg">
                      <Loader className="h-6 w-6 mr-2 animate-spin text-blue-600" />
                      <span>Processing import data...</span>
                    </div>
                  )}

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-800">Import Guidelines</h4>
                        <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                          <li>• Ensure data format matches export template</li>
                          <li>• Backup your current data before importing</li>
                          <li>• Verify data integrity after import</li>
                          <li>• Large files may take time to process</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Records</p>
                <p className="text-lg font-bold">1,247</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">This Month</p>
                <p className="text-lg font-bold">156</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Data Size</p>
                <p className="text-lg font-bold">2.4 MB</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Last Backup</p>
                <p className="text-lg font-bold">2 hrs ago</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}