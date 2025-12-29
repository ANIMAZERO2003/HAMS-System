import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'

interface Notification {
  id: string
  farmerId: string
  type: 'sale' | 'market' | 'system' | 'harvest'
  severity: 'info' | 'warning' | 'error' | 'success'
  title: string
  message: string
  timestamp: Date
  read: boolean
  priority: 'low' | 'medium' | 'high' | 'critical'
  action_required: boolean
  metadata?: Record<string, any>
}

// In-memory storage (in production, use a database)
let notifications: Notification[] = []

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const farmerId = searchParams.get('farmerId')
    const unreadOnly = searchParams.get('unreadOnly') === 'true'
    const actionRequiredOnly = searchParams.get('actionRequiredOnly') === 'true'

    if (!farmerId) {
      return NextResponse.json(
        { error: 'Farmer ID is required' },
        { status: 400 }
      )
    }

    let filteredNotifications = notifications.filter(n => n.farmerId === farmerId)

    // Filter unread only
    if (unreadOnly) {
      filteredNotifications = filteredNotifications.filter(n => !n.read)
    }

    // Filter action required only
    if (actionRequiredOnly) {
      filteredNotifications = filteredNotifications.filter(n => n.action_required)
    }

    // Sort by timestamp (newest first)
    filteredNotifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

    return NextResponse.json({
      success: true,
      data: filteredNotifications,
      unreadCount: notifications.filter(n => n.farmerId === farmerId && !n.read).length,
      actionRequiredCount: notifications.filter(n => n.farmerId === farmerId && n.action_required).length
    })

  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const notificationData = await request.json()

    // Validate required fields
    if (!notificationData.farmerId || !notificationData.title || !notificationData.message) {
      return NextResponse.json(
        { error: 'Missing required notification data' },
        { status: 400 }
      )
    }

    const newNotification: Notification = {
      id: randomUUID(),
      farmerId: notificationData.farmerId,
      type: notificationData.type || 'system',
      severity: notificationData.severity || 'info',
      title: notificationData.title,
      message: notificationData.message,
      timestamp: new Date(),
      read: false,
      priority: notificationData.priority || 'medium',
      action_required: notificationData.action_required || false,
      metadata: notificationData.metadata
    }

    notifications.push(newNotification)

    return NextResponse.json({
      success: true,
      message: 'Notification created successfully',
      data: newNotification
    })

  } catch (error) {
    console.error('Error creating notification:', error)
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const farmerId = searchParams.get('farmerId')
    const notificationId = searchParams.get('notificationId')

    if (!farmerId) {
      return NextResponse.json(
        { error: 'Farmer ID is required' },
        { status: 400 }
      )
    }

    const updateData = await request.json()

    let updatedNotifications = notifications.filter(n => n.farmerId === farmerId)

    // If notificationId is provided, update specific notification
    if (notificationId) {
      updatedNotifications = updatedNotifications.map(n => 
        n.id === notificationId ? { ...n, ...updateData } : n
      )
    } else {
      // Update all notifications for the farmer
      updatedNotifications = updatedNotifications.map(n => ({ ...n, ...updateData }))
    }

    // Update the main notifications array
    notifications = notifications.map(n => {
      if (n.farmerId === farmerId) {
        const updated = updatedNotifications.find(un => un.id === n.id)
        return updated || n
      }
      return n
    })

    return NextResponse.json({
      success: true,
      message: 'Notifications updated successfully'
    })

  } catch (error) {
    console.error('Error updating notifications:', error)
    return NextResponse.json(
      { error: 'Failed to update notifications' },
      { status: 500 }
    )
  }
}

// Delete notification
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const farmerId = searchParams.get('farmerId')
    const notificationId = searchParams.get('notificationId')

    if (!farmerId) {
      return NextResponse.json(
        { error: 'Farmer ID is required' },
        { status: 400 }
      )
    }

    if (notificationId) {
      // Delete specific notification
      notifications = notifications.filter(n => !(n.farmerId === farmerId && n.id === notificationId))
    } else {
      // Delete all notifications for the farmer
      notifications = notifications.filter(n => n.farmerId !== farmerId)
    }

    return NextResponse.json({
      success: true,
      message: 'Notifications deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting notifications:', error)
    return NextResponse.json(
      { error: 'Failed to delete notifications' },
      { status: 500 }
    )
  }
}