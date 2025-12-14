// Notification Service - Queez Learning Platform
// Handles notifications

import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-4f5152ab`;

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : `Bearer ${publicAnonKey}`
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  
  if (!data.success) {
    throw new Error(data.message || 'Operation failed');
  }
  
  return data;
}

// =============================================
// TYPES
// =============================================

export interface Notification {
  id: string;
  user_id: string;
  type: 'assignment' | 'quiz' | 'achievement' | 'info';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

// =============================================
// NOTIFICATION FUNCTIONS
// =============================================

export async function getNotifications(): Promise<Notification[]> {
  const response = await fetch(`${API_BASE_URL}/teacher/notifications`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: Notification[] }>(response);
  return result.data;
}

export async function deleteNotification(notificationId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/teacher/notification/${notificationId}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });

  await handleResponse(response);
}

export async function getUnreadCount(): Promise<number> {
  try {
    const notifications = await getNotifications();
    return notifications.filter(n => !n.is_read).length;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
}
