"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Clock, User, Activity as ActivityIcon } from "lucide-react"

interface Activity {
  id: string
  action: string
  description: string
  table_name?: string
  record_id?: string
  severity: string
  created_at: string
  user_name?: string
  farmer_id?: string
}

interface ActivityFeedProps {
  farmerId: string
  section: 'crop' | 'harvest' | 'land'
  title: string
  limit?: number
}

export function ActivityFeed({ farmerId, section, title, limit = 10 }: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchActivities = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      console.log(`Fetching activities for farmer ${farmerId}, section: ${section}`)
      
      // Validate farmerId
      if (!farmerId || !farmerId.trim()) {
        setActivities([])
        return
      }
      
      const response = await fetch(`/api/farmer/activities?farmerId=${encodeURIComponent(farmerId)}&section=${encodeURIComponent(section)}&limit=${limit}`)
      
      if (!response.ok) {
        console.warn(`Activity API returned status: ${response.status}`)
        setActivities([])
        return
      }
      
      const data = await response.json()
      
      if (data && data.success && Array.isArray(data.data)) {
        setActivities(Array.isArray(data.data) ? data.data : [])
        console.log('Fetched activities:', Array.isArray(data.data) ? data.data.length : 0)
      } else {
        console.warn('Activity API returned error or invalid data:', data?.error || 'Unknown error')
        setActivities([])
      }
    } catch (err: any) {
      console.warn('Error fetching activities (non-fatal):', err?.message || 'Unknown error')
      setActivities([])
      // Don't set error state to avoid showing error UI
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (farmerId && farmerId.trim()) {
      fetchActivities()
    } else {
      setActivities([])
      setIsLoading(false)
    }
  }, [farmerId, section])

  const getActivityIcon = (action: string) => {
    if (action.includes('create') || action.includes('add')) return '➕'
    if (action.includes('update') || action.includes('edit')) return '✏️'
    if (action.includes('delete') || action.includes('remove')) return '🗑️'
    if (action.includes('view')) return '👁️'
    if (action.includes('crop')) return '🌱'
    if (action.includes('harvest')) return '🌾'
    if (action.includes('land')) return '🗺️'
    return '📝'
  }

  const getActivityTitle = (action: string) => {
    if (action.includes('create') || action.includes('add')) return 'Created'
    if (action.includes('update') || action.includes('edit')) return 'Updated'
    if (action.includes('delete') || action.includes('remove')) return 'Deleted'
    if (action.includes('view')) return 'Viewed'
    if (action.includes('crop')) return 'Crop Activity'
    if (action.includes('harvest')) return 'Harvest Activity'
    if (action.includes('land')) return 'Land Activity'
    return 'Activity'
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'destructive'
      case 'warning': return 'secondary'
      case 'critical': return 'destructive'
      default: return 'default'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    return `${Math.floor(diffInSeconds / 86400)}d ago`
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ActivityIcon className="h-5 w-5" />
            {title}
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchActivities}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <div className="text-red-500 mb-2">⚠️ {error}</div>
            <Button variant="outline" size="sm" onClick={fetchActivities}>
              Try Again
            </Button>
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8">
            <ActivityIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 mb-2">No recent activities</p>
            <p className="text-sm text-gray-400">
              Activities will appear here as you use the {section} section
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center text-sm">
                    {getActivityIcon(activity.action)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {getActivityTitle(activity.action)}
                    </p>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getSeverityColor(activity.severity) as any} className="text-xs">
                        {activity.severity}
                      </Badge>
                      <span className="text-xs text-gray-500 flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatTimeAgo(activity.created_at)}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {activity.description || 'No description available'}
                  </p>
                  <div className="flex items-center mt-2 text-xs text-gray-500">
                    <User className="h-3 w-3 mr-1" />
                    <span>{activity.user_name || 'Unknown User'}</span>
                    {activity.farmer_id && (
                      <>
                        <span className="mx-2">•</span>
                        <span>{activity.farmer_id}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}