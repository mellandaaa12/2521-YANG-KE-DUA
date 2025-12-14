// Supabase Client - Queez Learning Platform
// Direct Supabase client for advanced operations

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseKey = publicAnonKey;

// Create singleton Supabase client
let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false, // We use custom localStorage session management
        autoRefreshToken: false
      }
    });
  }
  
  return supabaseInstance;
}

// Export for convenience
export const supabase = getSupabaseClient();

// =============================================
// DIRECT DATABASE QUERIES (if needed)
// =============================================

export async function queryDatabase<T = any>(
  table: string,
  options?: {
    select?: string;
    filter?: Record<string, any>;
    order?: { column: string; ascending?: boolean };
    limit?: number;
  }
): Promise<T[]> {
  const client = getSupabaseClient();
  
  let query = client.from(table).select(options?.select || '*');
  
  // Apply filters
  if (options?.filter) {
    for (const [key, value] of Object.entries(options.filter)) {
      query = query.eq(key, value);
    }
  }
  
  // Apply ordering
  if (options?.order) {
    query = query.order(options.order.column, { 
      ascending: options.order.ascending ?? true 
    });
  }
  
  // Apply limit
  if (options?.limit) {
    query = query.limit(options.limit);
  }
  
  const { data, error } = await query;
  
  if (error) {
    throw new Error(`Database query error: ${error.message}`);
  }
  
  return (data || []) as T[];
}

export async function insertIntoDatabase<T = any>(
  table: string,
  data: Partial<T>
): Promise<T> {
  const client = getSupabaseClient();
  
  const { data: result, error } = await client
    .from(table)
    .insert([data])
    .select()
    .single();
  
  if (error) {
    throw new Error(`Database insert error: ${error.message}`);
  }
  
  return result as T;
}

export async function updateInDatabase<T = any>(
  table: string,
  id: string,
  updates: Partial<T>
): Promise<T> {
  const client = getSupabaseClient();
  
  const { data, error } = await client
    .from(table)
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    throw new Error(`Database update error: ${error.message}`);
  }
  
  return data as T;
}

export async function deleteFromDatabase(
  table: string,
  id: string
): Promise<void> {
  const client = getSupabaseClient();
  
  const { error } = await client
    .from(table)
    .delete()
    .eq('id', id);
  
  if (error) {
    throw new Error(`Database delete error: ${error.message}`);
  }
}
