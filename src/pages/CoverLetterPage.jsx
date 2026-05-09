import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { generateCoverLetter } from './coverLetterEngine'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    success: '#4ADE80', danger: '#F87171',
    textMuted: '#94A3B8', textDim: '#64748B',
    border: 'rgba(99,102,241,0.20)', bgCard: 'rgba(15,20,50,0.75)',
}

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }
const stagger = { show: { transition: { staggerChildren: 0.07 } } }

const ROLES = [
    'Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
    'Data Analyst', 'Data Scientist', 'Product Manager', 'UI/UX Designer', 'DevOps Engineer',
]

const TONES = [
    { id: 'professional', label: 'Professional', icon: '👔', desc: 'Formal, structured' },
    { id: 'executive', label: 'Executive', icon: '🏦', desc: 'Results-driven' },
    { id: 'confident', label: 'Confident', icon: '🚀', desc: 'Direct & Bold' },
    { id: 'friendly', label: 'Friendly', icon: '😊', desc: 'Warm & Casual' },
    { id: 'short', label: 'Short', icon: '⚡', desc: 'Quick 1-paragraph' },
    { id: 'creative', label: 'Creative', icon: '🎨', desc: 'Storytelling' },
]

function Field({ label, required, children }) {
    return (
        <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-widest" style={{ color: B.textDim }}>
                {label} {required && <span style={{ color: B.danger }}>*</span>}
            </label>
            {children}
        </div>
    )
}

const inputStyle = {
    background: 'rgba(8,12,36,0.70)',
    border: `1px solid ${B.border}`,
    borderRadius: '0.875rem',
    color: '#F1F5F9',
    padding: '0.75rem 1rem',
    fontSize: '0.875rem',
    outline: 'none',
    width: '100%',
}

export default function CoverLetterPage() {
    const [form, setForm] = useState({ name: '', role: ROLES[0], company: '', tone: 'professional', skills: '', extra: '' })
    const [letter, setLetter] = useState('')
    const [generating, setGenerating] = useState(false)
    const [error, setError] = useState('')
    const [copied, setCopied] = useState(false)

    const update = (key, val) => setForm(f => ({ ...f, [key]: val }))

    const handleGenerate = async () => {
        setError('')
        if (!form.name.trim() || !form.company.trim()) {
            setError('Your name and company name are required.')
            return
        }
        setGenerating(true)
        await new Promise(r => setTimeout(r, 900))
        try {
            const result = generateCoverLetter(form)
            setLetter(result)
        } catch (e) {
            setError(e.message)
        }
        setGenerating(false)
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(letter)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleDownload = () => {
        const blob = new Blob([letter], { type: 'text/plain' })
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `cover_letter_${form.company.replace(/\s+/g, '_')}.txt`
        a.click()
    }

    return (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8 py-2">
            {/* Header */}
            <motion.div variants={fadeUp} className="space-y-2">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
                        style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' }}>✉️</div>
                    <div>
                        <h1 className="text-2xl font-black text-white">AI Cover Letter Generator</h1>
                        <p className="text-xs" style={{ color: B.textDim }}>Professional, personalized cover letters in seconds</p>
                    </div>
                    <span className="ml-auto text-[10px] font-black px-2 py-1 rounded-full"
                        style={{ background: 'rgba(6,182,212,0.15)', color: B.cyan }}>AI</span>
                </div>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* ── Form ── */}
                <motion.div variants={fadeUp} className="space-y-5">
                    <div className="rounded-2xl p-6 space-y-5"
                        style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
                        <h2 className="text-sm font-black text-white uppercase tracking-widest border-b pb-3" style={{ borderColor: B.border }}>
                            Your Details
                        </h2>

                        <Field label="Your Full Name" required>
                            <input value={form.name} onChange={e => update('name', e.target.value)}
                                placeholder="e.g. Priya Sharma" style={inputStyle} />
                        </Field>

                        <Field label="Target Role" required>
                            <select value={form.role} onChange={e => update('role', e.target.value)} style={inputStyle}>
                                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </Field>

                        <Field label="Company Name" required>
                            <input value={form.company} onChange={e => update('company', e.target.value)}
                                placeholder="e.g. Google, Infosys, Startup X" style={inputStyle} />
                        </Field>

                        <Field label="Your Key Skills">
                            <input value={form.skills} onChange={e => update('skills', e.target.value)}
                                placeholder="e.g. React, Python, Node.js, AWS" style={inputStyle} />
                        </Field>

                        <Field label="Custom Notes (Optional)">
                            <textarea value={form.extra} onChange={e => update('extra', e.target.value)}
                                placeholder="Any specific achievements, projects, or points to highlight..."
                                rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
                        </Field>
                    </div>

                    {/* Tone Selector */}
                    <div className="space-y-3">
                        <label className="text-xs font-black uppercase tracking-widest" style={{ color: B.textDim }}>
                            Letter Tone
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            {TONES.map(t => (
                                <button key={t.id} onClick={() => update('tone', t.id)}
                                    className="p-3 rounded-2xl text-center transition-all"
                                    style={{
                                        background: form.tone === t.id ? 'rgba(37,99,235,0.15)' : 'rgba(15,20,50,0.60)',
                                        border: `1px solid ${form.tone === t.id ? 'rgba(37,99,235,0.50)' : B.border}`,
                                        boxShadow: form.tone === t.id ? '0 4px 16px rgba(37,99,235,0.20)' : 'none',
                                    }}>
                                    <div className="text-xl mb-1">{t.icon}</div>
                                    <div className="text-xs font-black" style={{ color: form.tone === t.id ? '#60A5FA' : '#94A3B8' }}>{t.label}</div>
                                    <div className="text-[10px] mt-0.5" style={{ color: B.textDim }}>{t.desc}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && (
                        <p className="text-xs font-bold" style={{ color: B.danger }}>⚠ {error}</p>
                    )}

                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                        onClick={handleGenerate} disabled={generating}
                        className="w-full py-4 rounded-2xl text-white font-black text-sm tracking-wide"
                        style={{ background: `linear-gradient(135deg,${B.cyan},${B.primary})`, boxShadow: '0 8px 24px rgba(6,182,212,0.30)', opacity: generating ? 0.7 : 1 }}>
                        {generating ? '✨ Generating...' : '✉️ Generate Cover Letter'}
                    </motion.button>
                </motion.div>

                {/* ── Output ── */}
                <motion.div variants={fadeUp} className="space-y-4">
                    <AnimatePresence>
                        {letter ? (
                            <motion.div key="letter" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-black text-white">Your Cover Letter</h2>
                                    <div className="flex gap-2">
                                        <button onClick={handleCopy}
                                            className="px-3 py-1.5 rounded-xl text-[11px] font-black transition-all"
                                            style={{ background: copied ? 'rgba(74,222,128,0.15)' : 'rgba(99,102,241,0.15)', color: copied ? B.success : '#818CF8', border: `1px solid ${copied ? 'rgba(74,222,128,0.25)' : 'rgba(99,102,241,0.25)'}` }}>
                                            {copied ? '✓ Copied!' : '⧉ Copy'}
                                        </button>
                                        <button onClick={handleDownload}
                                            className="px-3 py-1.5 rounded-xl text-[11px] font-black transition-all"
                                            style={{ background: 'rgba(37,99,235,0.15)', color: '#60A5FA', border: '1px solid rgba(37,99,235,0.25)' }}>
                                            ↓ Download
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    value={letter}
                                    onChange={e => setLetter(e.target.value)}
                                    rows={22}
                                    className="w-full rounded-2xl p-5 text-sm leading-relaxed resize-none outline-none"
                                    style={{
                                        background: 'rgba(8,12,36,0.80)',
                                        border: `1px solid ${B.border}`,
                                        color: '#E2E8F0',
                                        fontFamily: 'Georgia, serif',
                                        lineHeight: '1.8',
                                    }}
                                />
                                <p className="text-[10px]" style={{ color: B.textDim }}>The letter is fully editable. Personalize it before sending!</p>
                            </motion.div>
                        ) : (
                            <motion.div key="placeholder"
                                className="flex flex-col items-center justify-center h-full min-h-80 rounded-2xl text-center space-y-4"
                                style={{ background: B.bgCard, border: `2px dashed ${B.border}`, backdropFilter: 'blur(12px)' }}>
                                <div className="text-5xl">✉️</div>
                                <div>
                                    <p className="font-bold text-white text-sm">Your cover letter will appear here</p>
                                    <p className="text-xs mt-1" style={{ color: B.textDim }}>Fill in the form and click Generate</p>
                                </div>
                                <div className="flex gap-3 flex-wrap justify-center text-[11px]" style={{ color: B.textDim }}>
                                    <span>📎 Role-specific opener</span>
                                    <span>🎯 Skills-driven body</span>
                                    <span>✨ Professional close</span>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </motion.div>
    )
}
