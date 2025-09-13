import { createClient } from '@supabase/supabase-js'

// Supabase project configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://ycjtunwuqjbpaccyemuo.supabase.co'
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljanR1bnd1cWpicGFjY3llbXVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc3NjU0NjgsImV4cCI6MjA3MzM0MTQ2OH0.TJbFV_N1O22lJN1Xib6MBShgYEXY8aR2yVC0-rj8qYo'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Helper function to handle Supabase errors
export const handleSupabaseError = (error, operation) => {
  console.error(`Supabase ${operation} error:`, error)
  throw new Error(error.message || `Failed to ${operation}`)
}

// Helper function to get current user
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return user
  } catch (error) {
    handleSupabaseError(error, 'get user')
  }
}
