"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, CheckCircle, X, AlertCircle, Info, AlertTriangle } from "lucide-react"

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
}

interface NotificationDropdownProps {
  userId: string
  userRole: string
}

export function NotificationDropdown({ userId, userRole }: NotificationDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadNotifications()
  }, [userId])

  const loadNotifications = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/marketplace/notifications?farmerId=${userId}`)
      const data = await response.json()
      
      if (data.success) {
        const formattedNotifications = data.data.map((notif: any) => ({
          ...notif,
          timestamp: new Date(notif.timestamp)
        }))
        setNotifications(formattedNotifications)
        setUnreadCount(data.unreadCount || 0)
      } else {
        // Fallback to sample notifications if API fails
        const sampleNotifications: Notification[] = [
          {
            id: "1",
            type: "weather",
            severity: "warning",
            title: "Heavy Rain Alert",
            message: "Heavy rainfall expected in your area within next 6 hours. Ensure proper drainage and avoid field operations.",
            timestamp: new Date(Date.now() - 15 * 60 * 1000),
            read: false,
            priority: "high",
            action_required: true,
            location: "Your Area"
          },
          {
            id: "2",
            type: "crop",
            severity: "error",
            title: "Pest Alert",
            message: "Pest activity detected in your crops. Immediate treatment recommended.",
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            read: false,
            priority: "critical",
            action_required: true
          },
          {
            id: "3",
            type: "market",
            severity: "success",
            title: "Price Increase",
            message: "Market prices for your products have increased by 15% this week.",
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
            read: true,
            priority: "medium",
            action_required: false
          }
        ]
        setNotifications(sampleNotifications)
        setUnreadCount(sampleNotifications.filter(n => !n.read).length)
      }
    } catch (error) {
      console.error('Error loading notifications:', error)
      // Use sample data on error
      const sampleNotifications: Notification[] = [
        {
          id: "1",
          type: "system",
          severity: "info",
          title: "System Notification",
          message: "Welcome to HAMS! Your account is ready to use.",
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          read: false,
          priority: "medium",
          action_required: false
        }
      ]
      setNotifications(sampleNotifications)
      setUnreadCount(1)
    } finally {
      setIsLoading(false)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/marketplace/notifications?farmerId=${userId}&notificationId=${notificationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ read: true })
      })
      
      if (response.ok) {
        setNotifications(prev => 
          prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
        )
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error('Error marking notification as read:', error)
      // Update locally even if API fails
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    }
  }

  const markAllAsRead = async () => {
    try {
      const response = await fetch(`/api/marketplace/notifications?farmerId=${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ read: true })
      })
      
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
        setUnreadCount(0)
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
      // Update locally even if API fails
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/marketplace/notifications?farmerId=${userId}&notificationId=${notificationId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId))
        const notification = notifications.find(n => n.id === notificationId)
        if (notification && !notification.read) {
          setUnreadCount(prev => Math.max(0, prev - 1))
        }
      }
    } catch (error) {
      console.error('Error deleting notification:', error)
      // Update locally even if API fails
      setNotifications(prev => prev.filter(n => n.id !== notificationId))
      const notification = notifications.find(n => n.id === notificationId)
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    }
  }

  const getIcon = (severity: Notification["severity"]) => {
    switch (severity) {
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return <Info className="h-4 w-4 text-blue-500" />
    }
  }

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date()
    const diff = now.getTime() - timestamp.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return "Just now"
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-red-500 text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <Card className="absolute right-0 top-full mt-2 w-96 max-h-96 overflow-hidden z-50 shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center">
                  <Bell className="h-5 w-5 mr-2" />
                  Notifications
                </CardTitle>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="text-xs"
                    >
                      Mark all read
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={loadNotifications}
                    disabled={isLoading}
                  >
                    {isLoading ? "..." : "↻"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No notifications</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-3 border-l-4 hover:bg-gray-50 transition-colors ${
                          !notification.read ? 'bg-blue-50 border-blue-400' : 'bg-white border-gray-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            <div className="flex-shrink-0 mt-1">
                              {getIcon(notification.severity)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className="text-sm font-semibold truncate">
                                  {notification.title}
                                </h4>
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                              </div>
                              <p className="text-sm text-gray-700 mb-2">
                                {notification.message}
                              </p>
                              <div className="flex items-center justify-between">
                                <div className="text-xs text-gray-500">
                                  {formatTimeAgo(notification.timestamp)}
                                </div>
                                <div className="flex items-center space-x-1">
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
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}