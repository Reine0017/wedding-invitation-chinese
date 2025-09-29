import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const SHARED_EMAIL = import.meta.env.SHARED_EMAIL

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables!')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function signInWithEmail(password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: SHARED_EMAIL,
    password: password,
  })

  return { data, error }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession()
  return { session, error }
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback)
}

// Guest functions
export const saveGuestRSVP = async (guestData) => {
  try {
    const { data, error } = await supabase
      .from('guests')
      .insert([guestData])
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error('Error saving RSVP:', error)
    throw error
  }
}

export const updateGuestScore = async (guestId, score) => {
  try {
    const { data: guest } = await supabase
      .from('guests')
      .select('game_high_score')
      .eq('id', guestId)
      .single()
    
    if (guest && score > (guest.game_high_score || 0)) {
      await supabase
        .from('guests')
        .update({ game_high_score: score, updated_at: new Date() })
        .eq('id', guestId)
    }
    
    // Save game session
    await supabase
      .from('game_sessions')
      .insert([{ guest_id: guestId, score }])
  } catch (error) {
    console.error('Error updating score:', error)
  }
}

export const getLeaderboard = async () => {
  try {
    const { data, error } = await supabase
      .from('guests')
      .select('name, game_high_score')
      .gt('game_high_score', 0)
      .order('game_high_score', { ascending: false })
      .limit(10)
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return []
  }
}