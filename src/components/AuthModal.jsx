import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabaseService } from '../services/supabaseService'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    bg: '#080C24', border: 'rgba(99,102,241,0.20)',
    textMuted: '#94A3B8'
}

const inputStyle = {
    background: 'rgba(15,20,50,0.50)',
    border: `1px solid ${B.border}`,
    borderRadius: '1rem',
    color: '#FFF',
    padding: '0.875rem 1.25rem',
    fontSize: '0.875rem',
    outline: 'none',
    width: '100%',
    transition: 'all 0.2s'
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
    const [mode, setMode] = useState('login') // 'login' or 'signup'
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!email.includes('@')) return setError('Please enter a valid email')
        if (password.length < 6) return setError('Password must be at least 6 characters')

        setIsLoading(true)
        try {
            let user;
            if (mode === 'login') {
                user = await supabaseService.signIn(email, password)
            } else {
                user = await supabaseService.signUp(email, password)
                if (user) {
                    setError('Success! Please check your email to confirm your account.')
                    setIsLoading(false)
                    return
                }
            }

            if (user) {
                const profile = await supabaseService.getUser()
                onAuthSuccess(profile)
                onClose()
            }
        } catch (err) {
            console.error('Auth error:', err)
            setError(err.message || 'Authentication failed. Please check your credentials.')
        } finally {
            setIsLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-md rounded-[2.5rem] overflow-hidden p-8 sm:p-10 shadow-2xl"
                style={{ background: '#0F172A', border: `1px solid ${B.border}` }}>

                {/* Decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />

                <div className="relative space-y-8">
                    <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-lg ring-4 ring-white/5">
                            🚀
                        </div>
                        <h2 className="text-2xl font-black text-white mt-4">
                            {mode === 'login' ? 'Welcome Back!' : 'Create Your Account'}
                        </h2>
                        <p className="text-sm text-slate-400">
                            {mode === 'login' ? 'Sign in to access your resumes & reports.' : 'Join 10k+ students optimizing their careers.'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5 text-left">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                style={inputStyle}
                                onFocus={(e) => e.target.style.borderColor = B.cyan}
                                onBlur={(e) => e.target.style.borderColor = B.border}
                                required
                            />
                        </div>

                        <div className="space-y-1.5 text-left">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={inputStyle}
                                onFocus={(e) => e.target.style.borderColor = B.cyan}
                                onBlur={(e) => e.target.style.borderColor = B.border}
                                required
                            />
                        </div>

                        {error && <p className={`text-xs font-bold text-center ${error.includes('Success') ? 'text-green-400' : 'text-red-400'}`}>⚠ {error}</p>}

                        <button
                            disabled={isLoading}
                            className="w-full py-4 rounded-2xl text-white font-black text-sm tracking-wide transition-all active:scale-95 disabled:opacity-50"
                            style={{
                                background: `linear-gradient(135deg, ${B.primary}, ${B.secondary})`,
                                boxShadow: '0 8px 24px rgba(37,99,235,0.30)'
                            }}>
                            {isLoading ? 'Wait a moment...' : mode === 'login' ? 'Sign In' : 'Start Free Trial'}
                        </button>
                    </form>

                    <div className="text-center">
                        <button
                            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                            className="text-xs font-bold text-slate-400 hover:text-white transition-colors">
                            {mode === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button className="flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-slate-800 text-xs font-bold text-white hover:bg-slate-800 transition-all">
                            <span className="text-lg">G</span> Google
                        </button>
                        <button className="flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-slate-800 text-xs font-bold text-white hover:bg-slate-800 transition-all">
                            <span className="text-lg">L</span> LinkedIn
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
