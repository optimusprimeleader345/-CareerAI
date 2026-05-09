import { supabase } from '../lib/supabaseClient'

export const supabaseService = {
    // ─── Authentication ──────────────────────────────────────────────────────
    signUp: async (email, password) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name: email.split('@')[0],
                    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`,
                    is_pro: false,
                }
            }
        })
        if (error) throw error
        return data.user
    },

    signIn: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })
        if (error) throw error
        return data.user
    },

    signOut: async () => {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
    },

    getUser: async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return null

        // Return a unified user object compatible with the existing UI
        return {
            id: user.id,
            email: user.email,
            name: user.user_metadata?.name || user.email.split('@')[0],
            avatar: user.user_metadata?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`,
            isPro: user.user_metadata?.is_pro || false,
            createdAt: user.created_at
        }
    },

    // ─── User Profile ────────────────────────────────────────────────────────
    updateUserProStatus: async (userId, isPro) => {
        const { data, error } = await supabase.auth.updateUser({
            data: { is_pro: isPro }
        })
        if (error) throw error
        return data.user
    }
}
