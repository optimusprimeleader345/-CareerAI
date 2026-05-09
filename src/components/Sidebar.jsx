import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabaseService } from '../services/supabaseService'

const B = {
    bg: '#080C24', bgCard: 'rgba(15,20,50,0.75)',
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    border: 'rgba(99,102,241,0.20)', textMuted: '#94A3B8', textDim: '#64748B',
}

const NAV_ITEMS = [
    { id: 'home', icon: '🏠', label: 'Home', badge: null },
    { id: 'resume', icon: '📄', label: 'AI Resume Generator', badge: 'AI' },
    { id: 'cover', icon: '✉️', label: 'AI Cover Letter', badge: 'AI' },
    { id: 'ats', icon: '🧠', label: 'ATS Analyzer', badge: null },
    { id: 'checker', icon: '📊', label: 'Resume Checker Pro', badge: 'PRO' },
    { id: 'interview', icon: '💡', label: 'Interview Prep', badge: null },
    { id: 'resources', icon: '📚', label: 'Resources', badge: 'NEW' },
    { id: 'blog', icon: '📈', label: 'Career Growth', badge: 'NEW' },
]

export default function Sidebar({ activePage, setActivePage, user, onLoginClick }) {
    const [collapsed, setCollapsed] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    const SidebarContent = () => (
        <div className="flex flex-col h-full" style={{ background: 'rgba(6,8,24,0.95)', borderRight: `1px solid ${B.border}` }}>
            {/* Logo */}
            <div className="px-5 py-6 flex items-center gap-3 border-b" style={{ borderColor: B.border }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
                    style={{ background: `linear-gradient(135deg,${B.primary},${B.secondary})`, boxShadow: '0 4px 12px rgba(37,99,235,0.35)' }}>
                    🛠️
                </div>
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.15 }}>
                            <div className="font-black text-white text-sm leading-none">CareerAI</div>
                            <div className="text-[9px] font-bold tracking-widest mt-0.5" style={{ color: B.cyan }}>STUDENT SUITE</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                    const isActive = activePage === item.id
                    return (
                        <motion.button
                            key={item.id}
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => { setActivePage(item.id); setMobileOpen(false) }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left"
                            style={{
                                background: isActive ? 'rgba(37,99,235,0.18)' : 'transparent',
                                border: isActive ? `1px solid rgba(37,99,235,0.35)` : '1px solid transparent',
                                color: isActive ? '#60A5FA' : B.textMuted,
                            }}>
                            <span className="text-base flex-shrink-0">{item.icon}</span>
                            <AnimatePresence>
                                {!collapsed && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        className="flex-1 flex items-center justify-between min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold truncate">{item.label}</span>
                                            {item.id === 'checker' && user?.isPro && <span className="text-[8px] bg-amber-500/20 text-amber-500 px-1 rounded">PRO</span>}
                                        </div>
                                        {item.badge && (
                                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md ml-2 flex-shrink-0"
                                                style={{
                                                    background: item.badge === 'AI' ? 'rgba(6,182,212,0.15)' : item.badge === 'PRO' ? 'rgba(124,58,237,0.20)' : 'rgba(37,99,235,0.15)',
                                                    color: item.badge === 'AI' ? '#06B6D4' : item.badge === 'PRO' ? '#A78BFA' : '#60A5FA',
                                                }}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    )
                })}
            </nav>

            {/* Footer / Profile */}
            <div className="px-3 pb-5 pt-3 border-t" style={{ borderColor: B.border }}>
                {user ? (
                    <div className="flex flex-col gap-2">
                        <button className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all text-left">
                            <img src={user.avatar} className="w-8 h-8 rounded-lg bg-slate-800" alt="" />
                            {!collapsed && (
                                <div className="min-w-0">
                                    <p className="text-xs font-black text-white truncate leading-none mb-1">{user.name}</p>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">
                                            {user.isPro ? 'Pro Member' : 'Free Account'}
                                        </span>
                                        {user.isPro && <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />}
                                    </div>
                                </div>
                            )}
                        </button>
                        {!collapsed && (
                            <button
                                onClick={() => supabaseService.signOut()}
                                className="text-[10px] font-black text-slate-600 hover:text-red-400 uppercase tracking-widest text-left px-2 py-1 transition-colors">
                                Log Out
                            </button>
                        )}
                        {!collapsed && (
                            <div className="mt-2 px-3 py-3 rounded-xl" style={{ background: 'rgba(37,99,235,0.06)', border: `1px solid rgba(37,99,235,0.12)` }}>
                                <p className="text-[10px] font-bold text-slate-500">v2.0 • Career Tools Suite</p>
                                <p className="text-[10px] text-slate-600 mt-0.5">Built for students & freshers</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <button
                        onClick={onLoginClick}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs transition-all hover:brightness-110 active:scale-95"
                        style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.secondary})`, color: '#FFF' }}>
                        <span>🔑</span>
                        {!collapsed && 'Sign In'}
                    </button>
                )}

                {/* Collapse button */}
                <button onClick={() => setCollapsed(c => !c)}
                    className="hidden md:flex w-full items-center gap-3 px-3 py-2.5 mt-2 rounded-xl transition-all"
                    style={{ color: B.textDim, background: 'transparent' }}
                    title={collapsed ? 'Expand' : 'Collapse'}>
                    <span className="text-base flex-shrink-0">{collapsed ? '»' : '«'}</span>
                    {!collapsed && <span className="text-xs font-bold">Collapse</span>}
                </button>
            </div>
        </div>
    )

    return (
        <>
            {/* Mobile hamburger */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(15,20,50,0.90)', border: `1px solid ${B.border}` }}
                onClick={() => setMobileOpen(o => !o)}>
                <span className="text-white text-lg">{mobileOpen ? '✕' : '☰'}</span>
            </button>

            {/* Mobile overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="md:hidden fixed inset-0 z-40 bg-black/70"
                        onClick={() => setMobileOpen(false)} />
                )}
            </AnimatePresence>

            {/* Mobile drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="md:hidden fixed left-0 top-0 bottom-0 z-50 w-64">
                        <SidebarContent />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Desktop sidebar */}
            <motion.div
                animate={{ width: collapsed ? 64 : 220 }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                className="hidden md:block flex-shrink-0 h-screen sticky top-0 overflow-hidden">
                <SidebarContent />
            </motion.div>
        </>
    )
}
