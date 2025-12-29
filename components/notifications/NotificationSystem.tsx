"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Bell, 
  CheckCircle, 
  X, 
  RefreshCw,
  Settings,
  Filter
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { NotificationComponent } from "./Notification"

export interface Notification {
  id: string
  type: "weather" | "crop" | "market" | "system" | "harvest" | "equipment" | "sales"
  severity: "info" | "warning" | "error" | "success"
  title: string
  message: string
  timestamp: Date
  read: boolean
  priority: "low" | "medium" | "high" | "critical"
  action_required: boolean
  location?: string
  metadata?: Record<string, any>
}

export function NotificationSystem() {
  const [systemSettings, setSystemSettings] = useState({
    enableRealTime: true,
    enableSound: false,
    autoMarkRead: false,
    maxNotifications: 50,
    retentionDays: 30
  })
  
  const [isExpanded, setIsExpanded] = useState(false)
  const [viewMode, setViewMode] = useState<"panel" | "full">("panel")

  return (
    <div className="w-full">
      {viewMode === "panel" ? (
        <Card className="w-full max-w-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center text-lg">
                <Bell className="h-5 w-5 mr-2" />
                Notification System
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  <Settings className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setViewMode("full")}
                >
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                Manage and view your agricultural notifications
              </div>
              
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => setViewMode("full")}
                >
                  <Bell className="h-4 w-4 mr-1" />
                  View All
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="flex-1"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Settings
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Notification System</h1>
            <div className="flex items-center space-x-2">
              <Select value={viewMode} onValueChange={(value: "panel" | "full") => setViewMode(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="panel">Panel View</SelectItem>
                  <SelectItem value="full">Full View</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <NotificationComponent />
            </div>
            
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">System Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Real-time Updates</span>
                    <Button
                      variant={systemSettings.enableRealTime ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSystemSettings(prev => ({
                        ...prev,
                        enableRealTime: !prev.enableRealTime
                      }))}
                    >
                      {systemSettings.enableRealTime ? "ON" : "OFF"}
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Sound Notifications</span>
                    <Button
                      variant={systemSettings.enableSound ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSystemSettings(prev => ({
                        ...prev,
                        enableSound: !prev.enableSound
                      }))}
                    >
                      {systemSettings.enableSound ? "ON" : "OFF"}
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Auto Mark as Read</span>
                    <Button
                      variant={systemSettings.autoMarkRead ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSystemSettings(prev => ({
                        ...prev,
                        autoMarkRead: !prev.autoMarkRead
                      }))}
                    >
                      {systemSettings.autoMarkRead ? "ON" : "OFF"}
                    </Button>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <label className="text-sm font-medium">Max Notifications</label>
                    <Select 
                      value={systemSettings.maxNotifications.toString()} 
                      onValueChange={(value) => setSystemSettings(prev => ({
                        ...prev,
                        maxNotifications: parseInt(value)
                      }))}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                        <SelectItem value="200">200</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <label className="text-sm font-medium">Retention Period</label>
                    <Select 
                      value={systemSettings.retentionDays.toString()} 
                      onValueChange={(value) => setSystemSettings(prev => ({
                        ...prev,
                        retentionDays: parseInt(value)
                      }))}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">7 days</SelectItem>
                        <SelectItem value="14">14 days</SelectItem>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark All as Read
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh Notifications
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-red-600">
                    <X className="h-4 w-4 mr-2" />
                    Clear All
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationSystem