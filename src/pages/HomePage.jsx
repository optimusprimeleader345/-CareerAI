import { motion } from 'framer-motion'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    success: '#4ADE80', warning: '#FCD34D',
    textMuted: '#94A3B8', textDim: '#64748B', border: 'rgba(99,102,241,0.20)',
    bgCard: 'rgba(15,20,50,0.75)',
}

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } }
const stagger = { show: { transition: { staggerChildren: 0.08 } } }

const TOOLS = [
    {
        id: 'resume', icon: '📄', title: 'AI Resume Generator',
        desc: 'Build a professional ATS-optimized resume with 7 templates. AI assists with summaries and impact bullets.',
        color: '#10B981', glow: 'rgba(16,185,129,0.25)', badge: 'AI',
        stats: '7 Templates • ATS Safe • PDF Export',
    },
    {
        id: 'cover', icon: '✉️', title: 'AI Cover Letter',
        desc: 'Generate a personalized cover letter in seconds. Choose your tone and let AI do the writing.',
        color: '#06B6D4', glow: 'rgba(6,182,212,0.25)', badge: 'AI',
        stats: '6 Tones • Role-Specific • Copy & Download',
    },
    {
        id: 'ats', icon: '🧠', title: 'ATS Analyzer',
        desc: 'Score your resume against real ATS filters with our 40/20/20/20 weighted engine.',
        color: '#2563EB', glow: 'rgba(37,99,235,0.25)', badge: null,
        stats: 'Keyword Match • Recruiter Audit • JD Analysis',
    },
    {
        id: 'checker', icon: '📊', title: 'Resume Checker Pro',
        desc: 'Enhancv-style deep scan — spelling, formatting, sections, skills, and keyword analysis.',
        color: '#7C3AED', glow: 'rgba(124,58,237,0.25)', badge: 'PRO',
        stats: '15+ Checks • JSON Report • Score /100',
    },
    {
        id: 'interview', icon: '💡', title: 'Interview Prep',
        desc: 'Role-specific question banks with sample answers. Practice mode shuffles random questions.',
        color: '#F59E0B', glow: 'rgba(245,158,11,0.25)', badge: null,
        stats: '6 Roles • HR + Tech + Behavioral • Tips',
    },
    {
        id: 'resources', icon: '📚', title: 'Knowledge Resources',
        desc: 'Comprehensive guides on resume optimization, cover letter hooks, and interview strategies.',
        color: '#8B5CF6', glow: 'rgba(139,92,246,0.25)', badge: 'NEW',
        stats: 'Resume • Cover Letter • Interview Strategy',
    },
    {
        id: 'blog', icon: '📈', title: 'Career Growth Hub',
        desc: 'Thorough guides to grow and excel in your professional career with blog-style articles.',
        color: '#EC4899', glow: 'rgba(236,72,153,0.25)', badge: 'NEW',
        stats: 'Networking • Office Etiquette • Psychology',
    },
]

const STATS = [
    { value: '10K+', label: 'Students Helped' },
    { value: '15+', label: 'Resume Checks' },
    { value: '40%', label: 'Higher Callback Rate' },
    { value: '4.9★', label: 'Student Rating' },
]

export default function HomePage({ setActivePage }) {
    return (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-14 py-2">

            {/* ── Hero ── */}
            <motion.div variants={fadeUp} className="text-center space-y-5 pt-6">
                <motion.div
                    initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest"
                    style={{ background: 'rgba(6,182,212,0.10)', color: B.cyan, border: '1px solid rgba(6,182,212,0.25)' }}>
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-cyan-400" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
                    </span>
                    Your Complete Career Toolkit
                </motion.div>

                <h1 className="text-5xl sm:text-6xl font-black text-white leading-tight tracking-tight">
                    Land Your Dream Job.<br />
                    <span style={{
                        backgroundImage: `linear-gradient(135deg,${B.primary} 0%,${B.secondary} 50%,${B.cyan} 100%)`,
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    }}>
                        Powered by AI.
                    </span>
                </h1>
                <p className="text-base max-w-xl mx-auto leading-relaxed" style={{ color: B.textMuted }}>
                    Everything a student needs to get hired — AI resume builder, cover letter generator,
                    ATS scanner, and interview prep, all in one place.
                </p>
            </motion.div>

            {/* ── Stats Strip ── */}
            <motion.div variants={fadeUp}
                className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {STATS.map((s, i) => (
                    <div key={i} className="text-center py-5 rounded-2xl"
                        style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
                        <div className="text-2xl font-black text-white">{s.value}</div>
                        <div className="text-[11px] font-bold mt-1" style={{ color: B.textDim }}>{s.label}</div>
                    </div>
                ))}
            </motion.div>

            {/* ── Tool Cards ── */}
            <motion.div variants={stagger} className="space-y-4">
                <motion.h2 variants={fadeUp} className="text-sm font-black uppercase tracking-widest" style={{ color: B.textDim }}>
                    Choose a Tool
                </motion.h2>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {TOOLS.map((tool) => (
                        <motion.button
                            key={tool.id}
                            variants={fadeUp}
                            whileHover={{ y: -4, boxShadow: `0 16px 48px ${tool.glow}` }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setActivePage(tool.id)}
                            className="text-left rounded-3xl p-6 space-y-4 transition-all"
                            style={{
                                background: B.bgCard,
                                border: `1px solid rgba(99,102,241,0.15)`,
                                backdropFilter: 'blur(14px)',
                            }}>
                            {/* Icon + Badge */}
                            <div className="flex items-start justify-between">
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                                    style={{ background: `${tool.color}18`, border: `1px solid ${tool.color}30` }}>
                                    {tool.icon}
                                </div>
                                {tool.badge && (
                                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest"
                                        style={{
                                            background: tool.badge === 'AI' ? 'rgba(6,182,212,0.15)' : 'rgba(124,58,237,0.20)',
                                            color: tool.badge === 'AI' ? B.cyan : '#A78BFA',
                                        }}>
                                        {tool.badge}
                                    </span>
                                )}
                            </div>
                            {/* Title */}
                            <div>
                                <h3 className="font-black text-white text-base">{tool.title}</h3>
                                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: B.textMuted }}>{tool.desc}</p>
                            </div>
                            {/* Stats */}
                            <div className="text-[10px] font-bold uppercase tracking-wider pt-1"
                                style={{ color: tool.color, borderTop: `1px solid ${tool.color}18` }}>
                                {tool.stats}
                            </div>
                            {/* Arrow */}
                            <div className="flex items-center justify-end">
                                <span className="text-xs font-black" style={{ color: tool.color }}>Open Tool →</span>
                            </div>
                        </motion.button>
                    ))}
                </div>
            </motion.div>

            {/* ── Quick Start CTA ── */}
            <motion.div variants={fadeUp}
                className="rounded-3xl p-8 text-center space-y-5"
                style={{ background: `linear-gradient(135deg,rgba(37,99,235,0.15),rgba(124,58,237,0.12))`, border: `1px solid rgba(99,102,241,0.25)` }}>
                <h3 className="text-2xl font-black text-white">Ready to stand out?</h3>
                <p className="text-sm" style={{ color: B.textMuted }}>
                    Start with the ATS Analyzer to see where your resume stands, then use the AI builder to fix it.
                </p>
                <div className="flex gap-3 justify-center flex-wrap">
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => setActivePage('ats')}
                        className="px-6 py-3 rounded-2xl text-white font-black text-sm"
                        style={{ background: `linear-gradient(135deg,${B.primary},${B.secondary})`, boxShadow: '0 8px 24px rgba(37,99,235,0.35)' }}>
                        🧠 Analyze My Resume
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => setActivePage('resume')}
                        className="px-6 py-3 rounded-2xl font-black text-sm"
                        style={{ border: `1px solid rgba(16,185,129,0.35)`, color: '#10B981', background: 'rgba(16,185,129,0.08)' }}>
                        📄 Build My Resume
                    </motion.button>
                </div>
            </motion.div>
        </motion.div>
    )
}
