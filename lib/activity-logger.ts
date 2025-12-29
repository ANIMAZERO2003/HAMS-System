// Activity logging utility functions
import { query } from './database';

export interface ActivityLogData {
  user_id: string;
  action: string;
  table_name?: string;
  record_id?: string;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
  severity?: 'info' | 'warning' | 'error' | 'critical';
  description?: string;
}

// Log a user activity
export async function logActivity(activityData: ActivityLogData): Promise<boolean> {
  try {
    // Check if audit_logs table exists by doing a simple query first
    try {
      const tableCheck = await query('SELECT 1 FROM audit_logs LIMIT 1');
      // If we get here without error, table exists
    } catch (tableError: any) {
      console.warn('Audit logs table does not exist or is not accessible. Activity logging disabled:', tableError.message);
      return false;
    }

    const sql = `
      INSERT INTO audit_logs (
        id, user_id, action, table_name, record_id, 
        old_values, new_values, ip_address, user_agent,
        severity, description, created_at
      ) VALUES (
        UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW()
      )
    `;

    const params = [
      activityData.user_id,
      activityData.action,
      activityData.table_name || null,
      activityData.record_id || null,
      activityData.old_values ? JSON.stringify(activityData.old_values) : null,
      activityData.new_values ? JSON.stringify(activityData.new_values) : null,
      activityData.ip_address || null,
      activityData.user_agent || null,
      activityData.severity || 'info',
      activityData.description || null
    ];

    const result = await query(sql, params);
    return result !== null;
  } catch (error: any) {
    console.warn('Error logging activity (non-fatal):', error.message);
    return false;
  }
}

// Log land-related activities
export async function logLandActivity(
  userId: string, 
  action: string, 
  landData?: any, 
  recordId?: string,
  description?: string
): Promise<boolean> {
  return logActivity({
    user_id: userId,
    action: `land_${action}`,
    table_name: 'lands',
    record_id: recordId,
    new_values: landData,
    description: description || `Land ${action}: ${landData?.land_title || 'Unknown land'}`,
    severity: 'info'
  });
}

// Log crop-related activities
export async function logCropActivity(
  userId: string, 
  action: string, 
  cropData?: any, 
  recordId?: string,
  description?: string
): Promise<boolean> {
  return logActivity({
    user_id: userId,
    action: `crop_${action}`,
    table_name: 'crops',
    record_id: recordId,
    new_values: cropData,
    description: description || `Crop ${action}: ${cropData?.crop_name || 'Unknown crop'}`,
    severity: 'info'
  });
}

// Log harvest-related activities
export async function logHarvestActivity(
  userId: string, 
  action: string, 
  harvestData?: any, 
  recordId?: string,
  description?: string
): Promise<boolean> {
  return logActivity({
    user_id: userId,
    action: `harvest_${action}`,
    table_name: 'harvests',
    record_id: recordId,
    new_values: harvestData,
    description: description || `Harvest ${action}: ${harvestData?.crop_name || 'Unknown harvest'}`,
    severity: 'info'
  });
}

// Get activities for a specific farmer and section
export async function getFarmerActivities(
  farmerId: string, 
  section?: 'crop' | 'harvest' | 'land',
  limit: number = 20
): Promise<any[]> {
  try {
    let sql = `
      SELECT 
        al.*,
        u.full_name as user_name,
        u.farmer_id
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE al.user_id = ?
    `;
    
    const params = [farmerId];
    
    // Filter by section if specified
    if (section) {
      switch (section.toLowerCase()) {
        case 'crop':
          sql += ` AND (al.table_name = 'crops' OR al.description LIKE '%crop%' OR al.action LIKE '%crop%')`;
          break;
        case 'harvest':
          sql += ` AND (al.table_name = 'harvests' OR al.description LIKE '%harvest%' OR al.action LIKE '%harvest%')`;
          break;
        case 'land':
          sql += ` AND (al.table_name = 'lands' OR al.description LIKE '%land%' OR al.action LIKE '%land%')`;
          break;
      }
    }
    
    sql += ` ORDER BY al.created_at DESC LIMIT ?`;
    params.push(limit.toString());

    const activities = await query(sql, params);
    return activities || [];
  } catch (error: any) {
    console.error('Error fetching farmer activities:', error);
    return [];
  }
}

// Format activity for display
export function formatActivityDisplay(activity: any): {
  icon: string;
  title: string;
  description: string;
  timestamp: string;
  severity: string;
} {
  const icon = getActivityIcon(activity.action);
  const title = getActivityTitle(activity.action);
  const description = activity.description || 'No description available';
  const timestamp = new Date(activity.created_at).toLocaleString();
  const severity = activity.severity || 'info';

  return {
    icon,
    title,
    description,
    timestamp,
    severity
  };
}

function getActivityIcon(action: string): string {
  if (action.includes('create') || action.includes('add')) return '➕';
  if (action.includes('update') || action.includes('edit')) return '✏️';
  if (action.includes('delete') || action.includes('remove')) return '🗑️';
  if (action.includes('view') || action.includes('view')) return '👁️';
  if (action.includes('login')) return '🔐';
  if (action.includes('logout')) return '🚪';
  if (action.includes('crop')) return '🌱';
  if (action.includes('harvest')) return '🌾';
  if (action.includes('land')) return '🗺️';
  return '📝';
}

function getActivityTitle(action: string): string {
  if (action.includes('create') || action.includes('add')) return 'Created';
  if (action.includes('update') || action.includes('edit')) return 'Updated';
  if (action.includes('delete') || action.includes('remove')) return 'Deleted';
  if (action.includes('view')) return 'Viewed';
  if (action.includes('login')) return 'Login';
  if (action.includes('logout')) return 'Logout';
  if (action.includes('crop')) return 'Crop Activity';
  if (action.includes('harvest')) return 'Harvest Activity';
  if (action.includes('land')) return 'Land Activity';
  return 'Activity';
}