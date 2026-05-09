import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TemplateClassic, TemplateModern, TemplateInternship, TemplateJDOptimized, TemplateExecutive, TemplateCreative, TemplateMinimalist } from './components/Templates'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    textLight: '#F1F5F9', textMuted: '#94A3B8', textDim: '#64748B',
    success: '#4ADE80', border: 'rgba(99,102,241,0.20)',
}
const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } } }
const stagger = { show: { transition: { staggerChildren: 0.07 } } }

// ─── ATS Scoring Logic ──────────────────────────────────────────────────────
function calculateATSScore(data, templateId) {
    let score = 0
    const res = data
    if (res.name && res.email && res.phone) score += 20
    if (res.summary && res.summary.length > 100) score += 15
    if (res.skills && res.skills.length >= 8) score += 15
    if (res.projects && res.projects.length >= 2) score += 20
    if (res.experience && res.experience.length >= 1) score += 15
    if (res.education && res.education.degree) score += 15

    // Template specific scoring
    if (templateId === 'classic' || templateId === 'executive' || templateId === 'minimal') score = Math.min(100, score + 5)
    if (templateId === 'jd-opt') score = Math.min(100, score + 10)

    return Math.min(100, score)
}

// ─── Role keyword suggestions ───────────────────────────────────────────────
const ROLE_SKILLS = {
    'Frontend Developer': ['React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite', 'Next.js', 'Redux', 'REST APIs', 'Git', 'Figma', 'Responsive Design', 'Web Performance'],
    'Backend Developer': ['Node.js', 'Python', 'Java', 'Express', 'FastAPI', 'PostgreSQL', 'MongoDB', 'REST API', 'GraphQL', 'Docker', 'Redis', 'JWT', 'SQL', 'Git'],
    'Full Stack Developer': ['React', 'Node.js', 'TypeScript', 'MongoDB', 'PostgreSQL', 'REST API', 'Docker', 'Git', 'Tailwind CSS', 'Next.js', 'JWT', 'Express'],
    'Data Analyst': ['Python', 'SQL', 'Excel', 'Pandas', 'NumPy', 'Matplotlib', 'Tableau', 'Power BI', 'Data Cleaning', 'Statistical Analysis', 'Jupyter Notebook', 'Google Sheets'],
    'ML / AI Engineer': ['Python', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy', 'Deep Learning', 'NLP', 'Computer Vision', 'Jupyter', 'MLflow', 'Git'],
    'Software Intern': ['Python', 'Java', 'JavaScript', 'Data Structures', 'Algorithms', 'Git', 'Problem Solving', 'OOP', 'SQL', 'REST APIs'],
}

// ─── Field helpers ─────────────────────────────────────────────────────────
function Field({ label, hint, children }) {
    return (
        <div className="space-y-1.5">
            <label className="block text-sm font-bold text-white uppercase tracking-tight">{label}</label>
            {hint && <p className="text-xs" style={{ color: B.textDim }}>{hint}</p>}
            {children}
        </div>
    )
}

function Input({ value, onChange, placeholder, type = 'text' }) {
    return (
        <input type={type} value={value} onChange={onChange} placeholder={placeholder}
            className="w-full rounded-xl text-sm focus:outline-none transition-all"
            style={{
                border: '1.5px solid rgba(99,102,241,0.25)', background: 'rgba(8,12,36,0.60)',
                color: '#E2E8F0', padding: '0.7rem 1rem', fontFamily: 'inherit'
            }}
            onFocus={e => { e.target.style.borderColor = 'rgba(99,102,241,0.70)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.13)' }}
            onBlur={e => { e.target.style.borderColor = 'rgba(99,102,241,0.25)'; e.target.style.boxShadow = 'none' }} />
    )
}

function Textarea({ value, onChange, placeholder, rows = 4 }) {
    return (
        <textarea rows={rows} value={value} onChange={onChange} placeholder={placeholder}
            className="w-full rounded-xl resize-none text-sm focus:outline-none transition-all"
            style={{
                border: '1.5px solid rgba(99,102,241,0.25)', background: 'rgba(8,12,36,0.60)',
                color: '#E2E8F0', padding: '0.7rem 1rem', fontFamily: 'inherit'
            }}
            onFocus={e => { e.target.style.borderColor = 'rgba(99,102,241,0.70)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.13)' }}
            onBlur={e => { e.target.style.borderColor = 'rgba(99,102,241,0.25)'; e.target.style.boxShadow = 'none' }} />
    )
}

function StepPill({ num, label, active, done }) {
    return (
        <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{
                    background: done ? 'rgba(74,222,128,0.25)' : active ? 'linear-gradient(135deg,#2563EB,#7C3AED)' : 'rgba(99,102,241,0.15)',
                    color: done ? '#4ADE80' : active ? '#fff' : '#64748B',
                    boxShadow: active ? '0 0 14px rgba(99,102,241,0.50)' : 'none'
                }}>
                {done ? '✓' : num}
            </div>
            <span className="text-xs font-semibold hidden sm:block" style={{ color: active ? '#A5B4FC' : done ? '#4ADE80' : '#64748B' }}>{label}</span>
        </div>
    )
}

const STEPS = ['Info', 'Skills', 'Projects', 'Education', 'Internships', 'Template']

export default function ResumeBuilder() {
    const [step, setStep] = useState(0)
    const [templateId, setTemplateId] = useState('classic')
    const [showPreview, setShowPreview] = useState(false)
    const [isGenerating, setIsGenerating] = useState(false)

    // ─── Structured Data State ─────────────────────────────────────────────
    const [data, setData] = useState({
        name: '', role: 'Frontend Developer', email: '', phone: '', location: '', linkedin: '', github: '',
        summary: '',
        skills: [],
        projects: [
            { title: '', date: '', bullets: [] },
            { title: '', date: '', bullets: [] }
        ],
        experience: [
            { role: '', company: '', duration: '', location: '', bullets: [] }
        ],
        education: { degree: '', institution: '', year: '', gpa: '' },
    })

    const score = useMemo(() => calculateATSScore(data, templateId), [data, templateId])

    const updateField = (root, field, val) => setData(prev => ({ ...prev, [root]: field ? { ...prev[root], [field]: val } : val }))
    const updateListField = (listName, index, field, val) => {
        setData(prev => ({
            ...prev,
            [listName]: prev[listName].map((item, idx) => {
                if (idx !== index) return item
                if (field === 'bullets') return { ...item, bullets: val.split('\n').filter(Boolean) }
                return { ...item, [field]: val }
            })
        }))
    }

    const toggleSkill = s => {
        setData(prev => ({
            ...prev,
            skills: prev.skills.includes(s) ? prev.skills.filter(x => x !== s) : [...prev.skills, s]
        }))
    }

    // ─── AI Assisted Generation (Structured) ───────────────────────────────
    const generateAISummary = () => {
        setIsGenerating(true)
        setTimeout(() => {
            // Strict Recruiter Persona: No fluff, focus on impact and technical stack.
            const summary = `Full Stack ${data.role} specialized in ${data.skills.slice(0, 4).join(', ')}. Engineered ${data.projects.length} full-cycle technical projects, with a focus on scalable architecture and performance optimization. Proficient in delivering quantified results (e.g., matching business needs with ${data.skills[0] || 'modern tech'}) in high-paced development environments.`
            updateField('summary', null, summary)
            setIsGenerating(false)
        }, 1200)
    }

    const generateAIProjectBullets = (index) => {
        setIsGenerating(true)
        setTimeout(() => {
            const roleContext = data.role.toLowerCase()
            let bullets = []
            // Strict Recruiter focus: Quantify everything. Avoid generic "passionate" or "hardworking".
            if (roleContext.includes('front')) {
                bullets = [
                    "Architected a responsive SPA using React, reducing initial page load by 35% through code-splitting and asset optimization.",
                    "Collaborated with cross-functional teams to integrate RESTful APIs, ensuring 100% data consistency across components.",
                    "Implemented automated testing with Vitest/Jest, achieving 80%+ coverage for core business logic."
                ]
            } else if (roleContext.includes('back')) {
                bullets = [
                    "Engineered a scalable Node.js backend using Express and PostgreSQL, handling concurrency for 1,000+ simultaneous connections.",
                    "Optimized database queries and indexing strategies, resulting in a 50% decrease in overall server response time.",
                    "Implemented secure JWT-based authentication and RBAC, enhancing system security for enterprise deployments."
                ]
            } else {
                bullets = [
                    "Developed and deployed a full-cycle technical solution using modern stack, focusing on performance and scalability.",
                    "Optimized system architecture to handle real-time data processing with minimal latency.",
                    "Conducted comprehensive code reviews and documentation, maintaining 95%+ code quality standards."
                ]
            }
            setData(prev => ({
                ...prev,
                projects: prev.projects.map((p, i) => i === index ? { ...p, bullets } : p)
            }))
            setIsGenerating(false)
        }, 1500)
    }

    const goNext = () => setStep(s => Math.min(s + 1, STEPS.length - 1))
    const goPrev = () => setStep(s => Math.max(s - 1, 0))

    const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'ML / AI Engineer', 'Software Intern']

    const renderPreview = () => {
        const Template = {
            classic: TemplateClassic,
            modern: TemplateModern,
            internship: TemplateInternship,
            'jd-opt': TemplateJDOptimized,
        }[templateId] || TemplateClassic;

        return <Template data={data} />;
    };

    return (
        <motion.div variants={stagger} initial="hidden" animate="show" className="pb-24">

            {/* Hero */}
            <motion.div variants={fadeUp} className="text-center pt-12 pb-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full"
                    style={{ background: 'rgba(99,102,241,0.14)', border: '1px solid rgba(99,102,241,0.35)', color: '#A5B4FC' }}>
                    ✍️ Production-Ready AI Resume Generator
                </div>
                <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white">
                    Generate Your <span style={{
                        background: 'linear-gradient(135deg,#60A5FA,#A78BFA,#22D3EE)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
                    }}>
                        ATS-Optimized Identity
                    </span>
                </h1>
                <p className="text-base max-w-lg mx-auto" style={{ color: '#94A3B8' }}>
                    Structured data engine. Role-specific optimization. Instant ATS-safe templates.
                </p>
            </motion.div>

            {/* Step indicator */}
            <motion.div variants={fadeUp} className="card p-4 flex items-center justify-between gap-2 mb-6 sticky top-20 z-40 bg-opacity-95 backdrop-blur-md">
                {STEPS.map((label, i) => (
                    <div key={label} className="flex items-center gap-1.5">
                        <button onClick={() => setStep(i)}>
                            <StepPill num={i + 1} label={label} active={step === i} done={step > i} />
                        </button>
                        {i < STEPS.length - 1 && (
                            <div className="w-4 h-px hidden sm:block" style={{ background: step > i ? 'rgba(74,222,128,0.50)' : 'rgba(99,102,241,0.20)' }} />
                        )}
                    </div>
                ))}
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-[1fr_420px]">

                {/* ─── Form pane ────────────────────────────────────── */}
                <AnimatePresence mode="wait">
                    <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="card p-7 space-y-6">

                        {/* STEP 0 — Personal Info */}
                        {step === 0 && <>
                            <h3 className="font-bold text-lg text-white">👤 Identity & Role</h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <Field label="Full Name"><Input value={data.name} onChange={e => updateField('name', null, e.target.value)} placeholder="Rohit Sharma" /></Field>
                                <Field label="Contact Email"><Input value={data.email} onChange={e => updateField('email', null, e.target.value)} placeholder="rohit@email.com" /></Field>
                                <Field label="Phone Number"><Input value={data.phone} onChange={e => updateField('phone', null, e.target.value)} placeholder="+91 98765 43210" /></Field>
                                <Field label="Location"><Input value={data.location} onChange={e => updateField('location', null, e.target.value)} placeholder="Mumbai, India" /></Field>
                            </div>
                            <Field label="Target Role">
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {ROLES.map(r => (
                                        <button key={r} onClick={() => updateField('role', null, r)}
                                            className="py-2 px-3 rounded-xl border text-[10px] sm:text-xs font-bold transition-all"
                                            style={{
                                                borderColor: data.role === r ? 'rgba(99,102,241,0.80)' : 'rgba(99,102,241,0.20)',
                                                background: data.role === r ? 'rgba(99,102,241,0.20)' : 'rgba(15,20,50,0.60)',
                                                color: data.role === r ? '#A5B4FC' : '#94A3B8'
                                            }}>{r}</button>
                                    ))}
                                </div>
                            </Field>
                            <Field label="Professional Summary">
                                <div className="space-y-2">
                                    <Textarea value={data.summary} onChange={e => updateField('summary', null, e.target.value)}
                                        placeholder="Brief professional profile optimized for the selected role..." />
                                    <button onClick={generateAISummary} disabled={isGenerating}
                                        className="text-[10px] font-bold px-3 py-1.5 rounded-lg border border-indigo-400/30 text-indigo-400 hover:bg-indigo-400/10 transition-colors uppercase tracking-widest">
                                        {isGenerating ? '⌛ Generating...' : '✨ AI Generate Summary'}
                                    </button>
                                </div>
                            </Field>
                        </>}

                        {/* STEP 1 — Skills */}
                        {step === 1 && <>
                            <h3 className="font-bold text-lg text-white">⚡ Technical Clusters</h3>
                            <div className="flex flex-wrap gap-2 mb-4">
                                {ROLE_SKILLS[data.role].map(s => (
                                    <button key={s} onClick={() => toggleSkill(s)}
                                        className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                                        style={{
                                            background: data.skills.includes(s) ? 'rgba(74,222,128,0.20)' : 'rgba(99,102,241,0.10)',
                                            color: data.skills.includes(s) ? '#4ADE80' : '#94A3B8',
                                            border: `1px solid ${data.skills.includes(s) ? 'rgba(74,222,128,0.40)' : 'rgba(99,102,241,0.20)'}`
                                        }}>{s}</button>
                                ))}
                            </div>
                        </>}

                        {/* STEP 2 — Projects */}
                        {step === 2 && <>
                            <h3 className="font-bold text-lg text-white">🚀 Key Projects</h3>
                            {data.projects.map((p, i) => (
                                <div key={i} className="space-y-3 p-5 rounded-2xl bg-black/40 border border-white/10 shadow-inner relative group">
                                    <div className="flex justify-between items-center">
                                        <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Project #{i + 1}</p>
                                        <button onClick={() => setData(prev => ({ ...prev, projects: prev.projects.filter((_, idx) => idx !== i) }))}
                                            className="text-[10px] text-red-400/50 hover:text-red-400 uppercase font-bold transition-colors">Remove</button>
                                    </div>
                                    <Field label="Project Title"><Input value={p.title} onChange={e => updateListField('projects', i, 'title', e.target.value)} /></Field>
                                    <Field label="Impact Bullets (One per line)">
                                        <div className="space-y-2">
                                            <Textarea value={p.bullets.join('\n')} onChange={e => updateListField('projects', i, 'bullets', e.target.value)} />
                                            <button onClick={() => generateAIProjectBullets(i)} disabled={isGenerating}
                                                className="text-[10px] font-bold px-3 py-1.5 rounded-lg border border-indigo-400/30 text-indigo-400 hover:bg-indigo-400/10 transition-colors uppercase tracking-widest">
                                                {isGenerating ? '⌛ Generating...' : '✨ AI Generate Bullets'}
                                            </button>
                                        </div>
                                    </Field>
                                </div>
                            ))}
                            <button onClick={() => setData(prev => ({ ...prev, projects: [...prev.projects, { title: '', bullets: [] }] }))}
                                className="w-full py-3 border-2 border-dashed border-white/10 rounded-2xl text-xs font-bold text-gray-400 hover:border-indigo-500/50 hover:text-white transition-all">
                                + Add Another Project
                            </button>
                        </>}

                        {/* STEP 3 — Education */}
                        {step === 3 && <>
                            <h3 className="font-bold text-lg text-white">🎓 Academic Background</h3>
                            <div className="space-y-4">
                                <Field label="Degree / Course"><Input value={data.education.degree} onChange={e => updateField('education', 'degree', e.target.value)} placeholder="B.E. Computer Science" /></Field>
                                <Field label="Institution Name"><Input value={data.education.institution} onChange={e => updateField('education', 'institution', e.target.value)} placeholder="PVPIT, Mumbai University" /></Field>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Year of Graduation"><Input value={data.education.year} onChange={e => updateField('education', 'year', e.target.value)} placeholder="2025" /></Field>
                                    <Field label="CGPA / Grade"><Input value={data.education.gpa} onChange={e => updateField('education', 'gpa', e.target.value)} placeholder="8.5 / 10" /></Field>
                                </div>
                            </div>
                        </>}

                        {/* STEP 4 — Experience */}
                        {step === 4 && <>
                            <h3 className="font-bold text-lg text-white">💼 Experience / Internships</h3>
                            {data.experience.map((exp, i) => (
                                <div key={i} className="space-y-4 p-5 rounded-2xl bg-black/40 border border-white/10 shadow-inner relative">
                                    <div className="flex justify-between items-center">
                                        <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Experience #{i + 1}</p>
                                        <button onClick={() => setData(prev => ({ ...prev, experience: prev.experience.filter((_, idx) => idx !== i) }))}
                                            className="text-[10px] text-red-400/50 hover:text-red-400 uppercase font-bold transition-colors">Remove</button>
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        <Field label="Job Title"><Input value={exp.role} onChange={e => updateListField('experience', i, 'role', e.target.value)} placeholder="SDE Intern" /></Field>
                                        <Field label="Company"><Input value={exp.company} onChange={e => updateListField('experience', i, 'company', e.target.value)} placeholder="Google" /></Field>
                                        <Field label="Duration"><Input value={exp.duration} onChange={e => updateListField('experience', i, 'duration', e.target.value)} placeholder="May 2024 - Aug 2024" /></Field>
                                        <Field label="Location"><Input value={exp.location} onChange={e => updateListField('experience', i, 'location', e.target.value)} placeholder="Remote" /></Field>
                                    </div>
                                    <Field label="Responsibilities (One per line)">
                                        <Textarea value={exp.bullets.join('\n')} onChange={e => updateListField('experience', i, 'bullets', e.target.value)} />
                                    </Field>
                                </div>
                            ))}
                            <button onClick={() => setData(prev => ({ ...prev, experience: [...prev.experience, { role: '', company: '', duration: '', location: '', bullets: [] }] }))}
                                className="w-full py-3 border-2 border-dashed border-white/10 rounded-2xl text-xs font-bold text-gray-400 hover:border-indigo-500/50 hover:text-white transition-all">
                                + Add Another Experience
                            </button>
                        </>}

                        {/* STEP 5 — Template Selection */}
                        {step === 5 && <>
                            <h3 className="font-bold text-lg text-white">🎨 Export Template</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { id: 'classic', name: 'ATS Classic', icon: '🏛️' },
                                    { id: 'modern', name: 'Modern ATS', icon: '💎' },
                                    { id: 'intern', name: 'Internship', icon: '🎓' },
                                    { id: 'jd-opt', name: 'JD Optimized', icon: '🎯' },
                                    { id: 'executive', name: 'Executive', icon: '👔' },
                                    { id: 'creative', name: 'Creative', icon: '🎨' },
                                    { id: 'minimal', name: 'Minimalist', icon: '🌑' },
                                ].map(t => (
                                    <button key={t.id} onClick={() => setTemplateId(t.id)}
                                        className="p-4 rounded-2xl border text-left space-y-1 transition-all"
                                        style={{
                                            borderColor: templateId === t.id ? '#6366F1' : 'rgba(99,102,241,0.20)',
                                            background: templateId === t.id ? 'rgba(99,102,241,0.15)' : 'transparent',
                                            boxShadow: templateId === t.id ? '0 0 20px rgba(99,102,241,0.2)' : 'none'
                                        }}>
                                        <p className="font-bold text-sm text-white">{t.name}</p>
                                        <p className="text-[10px]" style={{ color: B.textMuted }}>{t.desc}</p>
                                    </button>
                                ))}
                            </div>
                        </>}

                        {/* Nav buttons */}
                        <div className="flex items-center justify-between pt-4 border-t border-white/10">
                            <button onClick={goPrev} disabled={step === 0} className="px-5 py-2.5 rounded-xl text-xs font-bold bg-white/5 text-gray-400 disabled:opacity-20">Back</button>
                            <button onClick={goNext} className="px-5 py-2.5 rounded-xl text-white text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600">
                                {step === STEPS.length - 1 ? 'Finish' : 'Next →'}
                            </button>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* ─── Preview Pane ───────────────────────────────── */}
                <div className="space-y-6">
                    {/* Live ATS Score */}
                    <div className="card p-6 bg-gradient-to-br from-indigo-900/20 to-blue-900/10 border-indigo-500/20">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-white text-sm">Live ATS Score</h3>
                            <div className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-bold">Excellent</div>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-black text-white">{score}</span>
                            <span className="text-sm text-gray-500 font-bold">/ 100</span>
                        </div>
                        <div className="mt-4 h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }} className="h-full bg-blue-500 shadow-[0_0_10px_#3B82F6]" />
                        </div>
                    </div>

                    {/* Template Preview (Scalable) */}
                    <div className="card p-2 bg-gray-50 overflow-hidden relative group" style={{ height: '600px' }}>
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center backdrop-blur-[2px]">
                            <button onClick={() => setShowPreview(true)} className="px-6 py-3 bg-white text-black font-bold rounded-xl shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all">
                                Expand Preview
                            </button>
                        </div>
                        <div className="scale-[0.4] origin-top-left" style={{ width: '8.5in' }}>
                            {renderPreview()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Preview */}
            <AnimatePresence>
                {showPreview && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-10">
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-gray-200 rounded-3xl overflow-hidden w-full max-w-5xl h-full flex flex-col">
                            <div className="p-4 bg-white border-b flex items-center justify-between">
                                <h2 className="font-bold text-gray-900">Final ATS Resume Preview</h2>
                                <div className="flex gap-2">
                                    <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg text-xs">Download PDF</button>
                                    <button onClick={() => setShowPreview(false)} className="px-4 py-2 bg-gray-100 text-gray-900 font-bold rounded-lg text-xs">Close</button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto p-10 bg-gray-300">
                                <div className="shadow-2xl">{renderPreview()}</div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
