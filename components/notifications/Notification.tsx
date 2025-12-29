"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
// Optimize imports - only import used icons
import { Bell } from "lucide-react"
import { CheckCircle } from "lucide-react"
import { Info } from "lucide-react"
import { TrendingUp } from "lucide-react"
import { Droplets } from "lucide-react"
import { Thermometer } from "lucide-react"
import { X } from "lucide-react"
import { Calendar } from "lucide-react"
import { MapPin } from "lucide-react"
import { Leaf } from "lucide-react"
import { DollarSign } from "lucide-react"
import { RefreshCw } from "lucide-react"
import { Trash2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Notification {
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

export function NotificationComponent() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [filter, setFilter] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadNotifications()
    // Note: Automatic notification generation has been removed
    // Real-time updates can be implemented via WebSocket or polling if needed
  }, [])

  const loadNotifications = useCallback(() => {
    setIsLoading(true)
    // Simulate loading notifications from API
    setTimeout(() => {
      const sampleNotifications: Notification[] = [
        {
          id: "1",
          type: "weather",
          severity: "warning",
          title: "Heavy Rain Alert",
          message: "Heavy rainfall expected in Kandy area (GSD 45) within next 6 hours. Ensure proper drainage and avoid field operations.",
          timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
          read: false,
          priority: "high",
          action_required: true,
          location: "GSD 45, Kandy"
        },
        {
          id: "2",
          type: "crop",
          severity: "error",
          title: "Pest Alert - Tomato Crop",
          message: "Early blight detected in tomato plants in field A. Immediate treatment recommended.",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          read: false,
          priority: "critical",
          action_required: true,
          location: "Main Rice Field"
        },
        {
          id: "3",
          type: "market",
          severity: "success",
          title: "Price Increase - Organic Rice",
          message: "Organic rice prices have increased by 15% this week. Good time to sell your harvest.",
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
          read: true,
          priority: "medium",
          action_required: false
        },
        {
          id: "4",
          type: "harvest",
          severity: "info",
          title: "Harvest Ready Notification",
          message: "Your tomatoes in field B are ready for harvest. Estimated yield: 35kg.",
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
          read: false,
          priority: "medium",
          action_required: true,
          location: "Vegetable Plot"
        },
        {
          id: "5",
          type: "equipment",
          severity: "warning",
          title: "Maintenance Due",
          message: "Irrigation system maintenance is due in 3 days. Schedule service to avoid disruption.",
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          read: true,
          priority: "medium",
          action_required: true
        },
        {
          id: "6",
          type: "sales",
          severity: "success",
          title: "Order Fulfilled",
          message: "Your order #ORD-125 has been successfully delivered. Customer rated 5 stars!",
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
          read: true,
          priority: "low",
          action_required: false
        },
        {
          id: "7",
          type: "system",
          severity: "info",
          title: "AI Recommendations Updated",
          message: "New crop recommendations available based on recent weather patterns and market trends.",
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          read: true,
          priority: "low",
          action_required: false
        }
      ]
      setNotifications(sampleNotifications)
      setIsLoading(false)
    }, 1000)
  }, [])


  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(notif => notif.id === id ? { ...notif, read: true } : notif)
    )
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })))
  }, [])

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  const getFilteredNotifications = useMemo(() => {
    try {
      if (filter === "unread") return notifications.filter(n => !n.read)
      if (filter === "action-required") return notifications.filter(n => n.action_required)
      if (filter === "critical") return notifications.filter(n => n.priority === "critical")
      return notifications
    } catch (error) {
      console.warn('Error filtering notifications:', error)
      return notifications
    }
  }, [notifications, filter])

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications])
  const actionRequiredCount = useMemo(() => notifications.filter(n => n.action_required).length, [notifications])

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "weather": return <Thermometer className="h-4 w-4" />
      case "crop": return <Leaf className="h-4 w-4" />
      case "market": return <TrendingUp className="h-4 w-4" />
      case "system": return <Info className="h-4 w-4" />
      case "harvest": return <Calendar className="h-4 w-4" />
      case "equipment": return <Droplets className="h-4 w-4" />
      case "sales": return <DollarSign className="h-4 w-4" />
      default: return <Bell className="h-4 w-4" />
    }
  }

  const getSeverityColor = (severity: Notification["severity"]) => {
    switch (severity) {
      case "error": return "text-red-600 bg-red-50 border-red-200"
      case "warning": return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "success": return "text-green-600 bg-green-50 border-green-200"
      default: return "text-blue-600 bg-blue-50 border-blue-200"
    }
  }

  const getPriorityBadge = (priority: Notification["priority"]) => {
    const colors = {
      critical: "bg-red-100 text-red-800 border-red-200",
      high: "bg-orange-100 text-orange-800 border-orange-200",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
      low: "bg-gray-100 text-gray-800 border-gray-200"
    }
    
    return (
      <Badge className={colors[priority]} variant="outline">
        {priority.toUpperCase()}
      </Badge>
    )
  }

  const formatTimeAgo = (timestamp: Date) => {
    try {
      const now = new Date()
      const diff = now.getTime() - timestamp.getTime()
      const minutes = Math.floor(diff / 60000)
      const hours = Math.floor(minutes / 60)
      const days = Math.floor(hours / 24)

      if (days > 0) return `${days}d ago`
      if (hours > 0) return `${hours}h ago`
      if (minutes > 0) return `${minutes}m ago`
      return "Just now"
    } catch (error) {
      console.warn('Error formatting time:', error)
      return "Unknown"
    }
  }

  const filteredNotifications = getFilteredNotifications

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notifications Center
            {unreadCount > 0 && (
              <Badge className="ml-2 bg-red-500 text-white">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All ({notifications.length})</SelectItem>
                <SelectItem value="unread">Unread ({unreadCount})</SelectItem>
                <SelectItem value="action-required">Action Required ({actionRequiredCount})</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={loadNotifications} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-96 overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No notifications to display</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-l-4 hover:bg-gray-50 transition-colors ${
                    !notification.read ? 'bg-blue-50' : 'bg-white'
                  } ${getSeverityColor(notification.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="flex-shrink-0 mt-1">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="text-sm font-semibold truncate">
                            {notification.title}
                          </h4>
                          {getPriorityBadge(notification.priority)}
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {formatTimeAgo(notification.timestamp)}
                          </div>
                          {notification.location && (
                            <div className="flex items-center">
                              <MapPin className="h-3 w-3 mr-1" />
                              {notification.location}
                            </div>
                          )}
                          {notification.action_required && (
                            <Badge variant="outline" className="text-xs">
                              Action Required
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAsRead(notification.id)}
                          className="h-6 w-6 p-0"
                        >
                          <CheckCircle className="h-3 w-3" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteNotification(notification.id)}
                        className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {notifications.length > 0 && (
          <div className="p-4 border-t bg-gray-50">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {unreadCount} unread, {actionRequiredCount} need action
              </div>
              <div className="flex space-x-2">
                {unreadCount > 0 && (
                  <Button variant="outline" size="sm" onClick={markAllAsRead}>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Mark All Read
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={clearAll} className="text-red-600">
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear All
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}