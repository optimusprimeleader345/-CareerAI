import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { uploadResume, analyzeResume } from './resumeAnalyzerService'

// ── Brand (matches existing App.jsx) ─────────────────────────────────────────
const B = {
    bg: '#080C24', bgCard: 'rgba(15,20,50,0.75)',
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    success: '#4ADE80', warning: '#FCD34D', danger: '#F87171',
    border: 'rgba(99,102,241,0.20)', textMuted: '#94A3B8', textDim: '#64748B',
}

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }
const stagger = { show: { transition: { staggerChildren: 0.07 } } }

// ── Sub-components ────────────────────────────────────────────────────────────
function Badge({ status }) {
    const map = {
        pass: { bg: 'rgba(74,222,128,0.12)', color: '#4ADE80', label: 'PASS' },
        warn: { bg: 'rgba(252,211,77,0.12)', color: '#FCD34D', label: 'WARN' },
        fail: { bg: 'rgba(248,113,113,0.12)', color: '#F87171', label: 'FAIL' },
        present: { bg: 'rgba(74,222,128,0.12)', color: '#4ADE80', label: 'PRESENT' },
        missing: { bg: 'rgba(248,113,113,0.12)', color: '#F87171', label: 'MISSING' },
    }
    const s = map[status] || map.warn
    return (
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider"
            style={{ background: s.bg, color: s.color }}>
            {s.label}
        </span>
    )
}

function ScoreDonut({ score }) {
    const r = 54, circ = 2 * Math.PI * r
    const dash = (score / 100) * circ
    const color = score >= 80 ? B.success : score >= 60 ? B.warning : B.danger
    return (
        <div className="relative w-36 h-36 flex items-center justify-center">
            <svg width="144" height="144" viewBox="0 0 144 144" className="rotate-[-90deg]">
                <circle cx="72" cy="72" r={r} fill="none" stroke="rgba(99,102,241,0.12)" strokeWidth="12" />
                <motion.circle cx="72" cy="72" r={r} fill="none" stroke={color} strokeWidth="12"
                    strokeLinecap="round" strokeDasharray={circ}
                    initial={{ strokeDashoffset: circ }}
                    animate={{ strokeDashoffset: circ - dash }}
                    transition={{ duration: 1.2, ease: 'easeOut' }} />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-white">{score}</span>
                <span className="text-[10px] font-black tracking-widest" style={{ color: B.textDim }}>/ 100</span>
            </div>
        </div>
    )
}

function CheckCard({ title, icon, items }) {
    return (
        <motion.div variants={fadeUp} className="rounded-2xl p-5 space-y-3"
            style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-2">
                <span className="text-base">{icon}</span>
                <h3 className="text-xs font-black uppercase tracking-widest text-white">{title}</h3>
            </div>
            <div className="space-y-2">
                {items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium" style={{ color: B.textMuted }}>{item.label}</span>
                        <Badge status={item.status} />
                    </div>
                ))}
            </div>
        </motion.div>
    )
}

function ScoreBar({ label, score, color }) {
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between text-[11px]">
                <span style={{ color: B.textMuted }}>{label}</span>
                <span className="font-black" style={{ color }}>{score}/100</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(99,102,241,0.10)' }}>
                <motion.div className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 0.9, delay: 0.1 }} />
            </div>
        </div>
    )
}

function Pill({ word, type }) {
    const colors = {
        match: { bg: 'rgba(74,222,128,0.12)', color: '#4ADE80', border: 'rgba(74,222,128,0.25)' },
        missing: { bg: 'rgba(248,113,113,0.10)', color: '#F87171', border: 'rgba(248,113,113,0.20)' },
        skill: { bg: 'rgba(99,102,241,0.12)', color: '#818CF8', border: 'rgba(99,102,241,0.25)' },
    }
    const c = colors[type]
    return (
        <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide"
            style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
            {word}
        </span>
    )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────
export default function ResumeAnalyzer({ user, onUpgradeClick }) {
    const isPro = user?.isPro
    const [phase, setPhase] = useState('upload') // upload | analyzing | results
    const [error, setError] = useState('')
    const [uploadedFile, setUploadedFile] = useState(null)
    const [resumeText, setResumeText] = useState('')
    const [jobDescription, setJobDescription] = useState('')
    const [manualText, setManualText] = useState('')
    const [inputMode, setInputMode] = useState('file') // file | paste
    const [report, setReport] = useState(null)
    const [activeTab, setActiveTab] = useState('overview')
    const [showJSON, setShowJSON] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const fileRef = useRef()

    const handleFile = useCallback(async (file) => {
        setError('')
        try {
            const result = await uploadResume(file)
            setUploadedFile({ name: result.filename, wordCount: result.wordCount })
            setResumeText(result.text)
        } catch (e) {
            setError(e.message)
        }
    }, [])

    const handleDrop = useCallback((e) => {
        e.preventDefault()
        setIsDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) handleFile(file)
    }, [handleFile])

    const handleAnalyze = async () => {
        const text = inputMode === 'paste' ? manualText : resumeText
        if (!text || text.trim().length < 30) {
            setError('Please upload a file or paste your resume text first.')
            return
        }
        setPhase('analyzing')
        setError('')
        try {
            // Simulate async API call with a brief delay for UX
            await new Promise(r => setTimeout(r, 1200))
            const result = await analyzeResume({ text, jobDescription })
            setReport(result)
            setPhase('results')
        } catch (e) {
            setError(e.message)
            setPhase('upload')
        }
    }

    const reset = () => {
        setPhase('upload')
        setReport(null)
        setUploadedFile(null)
        setResumeText('')
        setManualText('')
        setJobDescription('')
        setError('')
        setActiveTab('overview')
    }

    // ── Render ──────────────────────────────────────────────────────────────────
    return (
        <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
            <AnimatePresence mode="wait">

                {/* ── Upload Phase ── */}
                {phase === 'upload' && (
                    <motion.div key="upload" variants={stagger} initial="hidden" animate="show" className="space-y-8">
                        <motion.div variants={fadeUp} className="text-center space-y-3 pt-4">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest mb-2"
                                style={{ background: 'rgba(37,99,235,0.12)', color: B.primary, border: `1px solid rgba(37,99,235,0.25)` }}>
                                ✦ Enhancv-Style Resume Checker
                            </div>
                            <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight">
                                Check Your Resume.<br />
                                <span style={{ backgroundImage: `linear-gradient(90deg,${B.primary},${B.secondary})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                    Beat the Competition.
                                </span>
                            </h1>
                            <p className="text-sm max-w-lg mx-auto leading-relaxed" style={{ color: B.textMuted }}>
                                Instant AI-powered analysis across content, formatting, sections, skills and keywords. Get a score + actionable fixes.
                            </p>
                        </motion.div>

                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Left: Resume Input */}
                            <motion.div variants={fadeUp} className="space-y-4">
                                {/* Mode toggle */}
                                <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(15,20,50,0.60)', border: `1px solid ${B.border}` }}>
                                    {['file', 'paste'].map(m => (
                                        <button key={m} onClick={() => setInputMode(m)}
                                            className="flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all"
                                            style={{
                                                background: inputMode === m ? B.bgCard : 'transparent',
                                                color: inputMode === m ? B.primary : B.textDim,
                                            }}>
                                            {m === 'file' ? '📎 Upload File' : '✏️ Paste Text'}
                                        </button>
                                    ))}
                                </div>

                                {inputMode === 'file' ? (
                                    <div
                                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                                        onDragLeave={() => setIsDragging(false)}
                                        onDrop={handleDrop}
                                        onClick={() => fileRef.current.click()}
                                        className="relative cursor-pointer rounded-2xl p-8 text-center transition-all space-y-3"
                                        style={{
                                            background: isDragging ? 'rgba(37,99,235,0.10)' : B.bgCard,
                                            border: `2px dashed ${isDragging ? B.primary : B.border}`,
                                            backdropFilter: 'blur(12px)',
                                        }}>
                                        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" className="hidden"
                                            onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
                                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto text-2xl"
                                            style={{ background: 'rgba(37,99,235,0.12)', border: `1px solid rgba(37,99,235,0.25)` }}>
                                            {uploadedFile ? '✅' : '📄'}
                                        </div>
                                        {uploadedFile ? (
                                            <div>
                                                <p className="font-black text-white text-sm">{uploadedFile.name}</p>
                                                <p className="text-[11px] mt-1" style={{ color: B.textMuted }}>{uploadedFile.wordCount} words extracted</p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="font-bold text-white text-sm">Drag & drop or click to upload</p>
                                                <p className="text-[11px] mt-1" style={{ color: B.textDim }}>PDF, DOCX, TXT supported</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <textarea
                                        value={manualText}
                                        onChange={e => setManualText(e.target.value)}
                                        placeholder="Paste your full resume text here..."
                                        rows={10}
                                        className="w-full rounded-2xl p-4 text-sm font-mono resize-none outline-none text-white placeholder:text-slate-600"
                                        style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}
                                    />
                                )}
                            </motion.div>

                            {/* Right: JD input */}
                            <motion.div variants={fadeUp} className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-black text-white">Job Description</span>
                                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ background: 'rgba(99,102,241,0.12)', color: '#818CF8' }}>OPTIONAL</span>
                                </div>
                                <textarea
                                    value={jobDescription}
                                    onChange={e => setJobDescription(e.target.value)}
                                    placeholder="Paste the job description to enable keyword matching..."
                                    rows={10}
                                    className="w-full rounded-2xl p-4 text-sm resize-none outline-none text-white placeholder:text-slate-600"
                                    style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}
                                />
                            </motion.div>
                        </div>

                        {error && (
                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="text-center text-sm font-bold" style={{ color: B.danger }}>
                                ⚠ {error}
                            </motion.p>
                        )}

                        <motion.div variants={fadeUp} className="flex justify-center">
                            <motion.button
                                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                onClick={handleAnalyze}
                                className="px-10 py-4 rounded-2xl text-white font-black text-sm tracking-wide"
                                style={{ background: `linear-gradient(135deg,${B.primary},${B.secondary})`, boxShadow: '0 12px 40px rgba(37,99,235,0.35)' }}>
                                🔍 Analyze Resume →
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}

                {/* ── Analyzing Phase ── */}
                {phase === 'analyzing' && (
                    <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center min-h-[50vh] space-y-8">
                        <div className="relative w-28 h-28">
                            <div className="absolute inset-0 rounded-full animate-spin"
                                style={{ border: '4px solid transparent', borderTopColor: B.primary }} />
                            <div className="absolute inset-2 rounded-full animate-spin"
                                style={{ border: '4px solid transparent', borderTopColor: B.secondary, animationDuration: '1.5s', animationDirection: 'reverse' }} />
                            <div className="absolute inset-0 flex items-center justify-center text-3xl">🔬</div>
                        </div>
                        <div className="text-center space-y-2">
                            <h2 className="text-2xl font-black text-white">Analyzing Resume...</h2>
                            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: B.cyan }}>Running 15+ checks</p>
                        </div>
                        <div className="flex gap-3 flex-wrap justify-center">
                            {['Content', 'Format', 'Sections', 'Skills', 'Keywords'].map((c, i) => (
                                <motion.span key={c} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.2 }}
                                    className="px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest"
                                    style={{ background: 'rgba(37,99,235,0.12)', color: B.primary, border: `1px solid rgba(37,99,235,0.20)` }}>
                                    ✓ {c}
                                </motion.span>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* ── Results Phase ── */}
                {phase === 'results' && report && (
                    <motion.div key="results" variants={stagger} initial="hidden" animate="show" className="space-y-8">
                        {/* Score header */}
                        <motion.div variants={fadeUp}
                            className="rounded-3xl p-8 flex flex-col sm:flex-row items-center gap-8"
                            style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
                            <ScoreDonut score={report.score} />
                            <div className="text-center sm:text-left space-y-3 flex-1">
                                <div>
                                    <span className="text-5xl font-black" style={{
                                        backgroundImage: `linear-gradient(90deg,${report.score >= 80 ? B.success : report.score >= 60 ? B.warning : B.danger},${B.primary})`,
                                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                                    }}>{report.grade}</span>
                                    <span className="text-lg font-black text-white ml-3">{report.verdict}</span>
                                </div>
                                <div className="space-y-2 max-w-sm">
                                    <ScoreBar label="Content" score={Math.round(
                                        ((report.content_checks.spelling.score + report.content_checks.repetition.score + report.content_checks.measurable_achievements.score) / 3)
                                    )} color={B.primary} />
                                    <ScoreBar label="Format" score={Math.round(
                                        (report.format_checks.resume_length.score + report.format_checks.long_bullet_points.score) / 2
                                    )} color={B.cyan} />
                                    <ScoreBar label="Sections" score={report.section_checks.section_score} color={B.secondary} />
                                    <ScoreBar label="Skills" score={report.skills_analysis.skills_score} color={B.success} />
                                    <ScoreBar label="Keywords" score={report.keyword_analysis.keyword_score} color={B.warning} />
                                </div>
                            </div>

                            {/* Issues count */}
                            <div className="text-center space-y-1 flex-shrink-0">
                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto text-2xl font-black text-white"
                                    style={{ background: report.issues.length === 0 ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.12)', border: `1px solid ${report.issues.length === 0 ? 'rgba(74,222,128,0.25)' : 'rgba(248,113,113,0.20)'}` }}>
                                    {report.issues.length}
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: B.textDim }}>Issues Found</p>
                            </div>
                        </motion.div>

                        {/* Tabs */}
                        <motion.div variants={fadeUp}>
                            <div className="flex gap-1.5 p-1.5 rounded-2xl mb-6" style={{ background: 'rgba(15,20,50,0.60)', border: `1px solid ${B.border}` }}>
                                {['overview', 'skills', 'keywords', 'report'].map(t => (
                                    <button key={t} onClick={() => setActiveTab(t)}
                                        className="flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                        style={{
                                            background: activeTab === t ? B.bgCard : 'transparent',
                                            color: activeTab === t ? B.primary : B.textDim,
                                        }}>
                                        {t === 'report' ? 'JSON Report' : t}
                                        {!isPro && t === 'report' && <span className="ml-1 text-[8px] opacity-70">🔒</span>}
                                    </button>
                                ))}
                            </div>

                            {/* Overview tab */}
                            {activeTab === 'overview' && (
                                <div className="space-y-6">
                                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <CheckCard title="Spelling" icon="🔤" items={[
                                            { label: 'Spelling check', status: report.content_checks.spelling.status },
                                            { label: `${report.content_checks.spelling.issues.length} error(s)`, status: report.content_checks.spelling.issues.length === 0 ? 'pass' : 'fail' },
                                        ]} />
                                        <CheckCard title="Repetition" icon="🔁" items={[
                                            { label: 'Word variety', status: report.content_checks.repetition.status },
                                            { label: `${report.content_checks.repetition.repeated_words.length} repeated word(s)`, status: report.content_checks.repetition.status },
                                        ]} />
                                        <CheckCard title="Achievements" icon="🏆" items={[
                                            { label: 'Measurable results', status: report.content_checks.measurable_achievements.status },
                                            { label: `${report.content_checks.measurable_achievements.found} metric(s) found`, status: report.content_checks.measurable_achievements.status },
                                        ]} />
                                        <CheckCard title="Resume Length" icon="📏" items={[
                                            { label: `${report.format_checks.resume_length.word_count} words`, status: report.format_checks.resume_length.status },
                                            { label: report.format_checks.resume_length.note, status: report.format_checks.resume_length.status },
                                        ]} />
                                        <CheckCard title="Bullet Points" icon="•" items={[
                                            { label: 'Bullet point length', status: report.format_checks.long_bullet_points.status },
                                            { label: `${report.format_checks.long_bullet_points.count} too-long point(s)`, status: report.format_checks.long_bullet_points.status },
                                        ]} />
                                        <CheckCard title="Sections" icon="📋" items={[
                                            { label: 'Contact', status: report.section_checks.contact },
                                            { label: 'Experience', status: report.section_checks.experience },
                                            { label: 'Education', status: report.section_checks.education },
                                            { label: 'Skills', status: report.section_checks.skills },
                                        ]} />
                                    </div>

                                    {/* Issues + Suggestions */}
                                    <div className="grid lg:grid-cols-2 gap-5 relative">
                                        {!isPro && (
                                            <div className="absolute inset-0 z-20 flex items-center justify-center p-6 backdrop-blur-md rounded-2xl overflow-hidden"
                                                style={{ background: 'rgba(8,12,36,0.40)', border: `1px solid ${B.border}` }}>
                                                <div className="text-center space-y-4 max-w-sm">
                                                    <div className="text-4xl">💎</div>
                                                    <h3 className="text-xl font-bold text-white">Unlock Expert Insights</h3>
                                                    <p className="text-xs leading-relaxed text-slate-400">
                                                        Get the full list of issues and specific bullet-point suggestions to fix your resume.
                                                    </p>
                                                    <button onClick={onUpgradeClick}
                                                        className="w-full py-3 rounded-xl text-white font-black text-xs transition-all"
                                                        style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.secondary})`, boxShadow: '0 8px 20px rgba(37,99,235,0.3)' }}>
                                                        Upgrade to Pro — ₹299
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        <div className="rounded-2xl p-5 space-y-3"
                                            style={{ background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.15)', opacity: isPro ? 1 : 0.3 }}>
                                            <h3 className="text-xs font-black uppercase tracking-widest" style={{ color: B.danger }}>⚠ Issues Found</h3>
                                            {report.issues.length === 0
                                                ? <p className="text-xs text-slate-400">No critical issues found — great job!</p>
                                                : <ul className="space-y-2">{report.issues.map((iss, i) => (
                                                    <li key={i} className="text-xs flex gap-2" style={{ color: B.textMuted }}>
                                                        <span style={{ color: B.danger }}>•</span>{iss}
                                                    </li>
                                                ))}</ul>}
                                        </div>
                                        <div className="rounded-2xl p-5 space-y-3"
                                            style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)' }}>
                                            <h3 className="text-xs font-black uppercase tracking-widest" style={{ color: B.success }}>💡 Suggestions</h3>
                                            {report.suggestions.length === 0
                                                ? <p className="text-xs text-slate-400">No suggestions — your resume looks solid!</p>
                                                : <ul className="space-y-2">{report.suggestions.map((s, i) => (
                                                    <li key={i} className="text-xs flex gap-2" style={{ color: B.textMuted }}>
                                                        <span style={{ color: B.success }}>✓</span>{s}
                                                    </li>
                                                ))}</ul>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Skills tab */}
                            {activeTab === 'skills' && (
                                <div className="space-y-6">
                                    <div className="rounded-2xl p-6 space-y-5"
                                        style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
                                        <div>
                                            <h3 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: B.success }}>✅ Detected Hard Skills ({report.skills_analysis.detected_hard_skills.length})</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {report.skills_analysis.detected_hard_skills.length > 0
                                                    ? report.skills_analysis.detected_hard_skills.map((s, i) => <Pill key={i} word={s} type="skill" />)
                                                    : <p className="text-xs text-slate-500">No recognized hard skills found. Add a dedicated Skills section.</p>}
                                            </div>
                                        </div>
                                        {report.skills_analysis.missing_skills.length > 0 && (
                                            <div>
                                                <h3 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: B.danger }}>❌ Missing from JD ({report.skills_analysis.missing_skills.length})</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {report.skills_analysis.missing_skills.map((s, i) => <Pill key={i} word={s} type="missing" />)}
                                                </div>
                                            </div>
                                        )}
                                        {!jobDescription && (
                                            <p className="text-xs p-3 rounded-xl" style={{ background: 'rgba(252,211,77,0.08)', color: B.warning }}>
                                                💡 Paste a Job Description in the upload screen to see missing skills analysis.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Keywords tab */}
                            {activeTab === 'keywords' && (
                                <div className="space-y-6">
                                    <div className="rounded-2xl p-6 space-y-5"
                                        style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
                                        {report.keyword_analysis.note && (
                                            <p className="text-xs p-3 rounded-xl" style={{ background: 'rgba(252,211,77,0.08)', color: B.warning }}>
                                                💡 {report.keyword_analysis.note}
                                            </p>
                                        )}
                                        {report.keyword_analysis.match_rate !== null && (
                                            <div className="text-center py-4">
                                                <span className="text-5xl font-black" style={{ color: report.keyword_analysis.match_rate >= 60 ? B.success : B.warning }}>
                                                    {report.keyword_analysis.match_rate}%
                                                </span>
                                                <p className="text-xs font-black uppercase tracking-widest mt-1" style={{ color: B.textDim }}>Keyword Match Rate</p>
                                            </div>
                                        )}
                                        {report.keyword_analysis.matched_keywords.length > 0 && (
                                            <div>
                                                <h3 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: B.success }}>Matched Keywords</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {report.keyword_analysis.matched_keywords.slice(0, 20).map((k, i) => <Pill key={i} word={k} type="match" />)}
                                                </div>
                                            </div>
                                        )}
                                        {report.keyword_analysis.missing_keywords.length > 0 && (
                                            <div>
                                                <h3 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: B.danger }}>Missing Keywords</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {report.keyword_analysis.missing_keywords.map((k, i) => <Pill key={i} word={k} type="missing" />)}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'report' && (
                                <div className="relative rounded-2xl p-5" style={{ background: 'rgba(0,0,0,0.55)', border: `1px solid ${B.border}` }}>
                                    {!isPro ? (
                                        <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                            <div className="text-4xl text-slate-600">📊</div>
                                            <p className="text-sm font-bold text-slate-400">JSON Export is a Pro Feature</p>
                                            <button onClick={onUpgradeClick} className="text-cyan-400 text-xs font-black underline">Unlock Now</button>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-xs font-black uppercase tracking-widest" style={{ color: B.cyan }}>Structured JSON Report</h3>
                                                <button onClick={() => { navigator.clipboard.writeText(JSON.stringify(report, null, 2)) }}
                                                    className="text-[10px] font-black px-3 py-1 rounded-lg transition-all"
                                                    style={{ background: 'rgba(99,102,241,0.15)', color: '#818CF8' }}>
                                                    Copy JSON
                                                </button>
                                            </div>
                                            <pre className="text-[11px] leading-relaxed overflow-x-auto max-h-96 text-green-400 font-mono">
                                                {JSON.stringify(report, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            )}
                        </motion.div>

                        {/* Reset button */}
                        <motion.div variants={fadeUp} className="flex justify-center pt-2">
                            <button onClick={reset}
                                className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                                style={{ border: `1px solid ${B.border}`, color: B.textDim, background: 'rgba(15,20,50,0.50)' }}>
                                ← Analyze Another Resume
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
