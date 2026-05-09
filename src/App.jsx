import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as pdfjsLib from 'pdfjs-dist'
import ResumeBuilder from './ResumeBuilder'
import ResumeAnalyzer from './analyzer/ResumeAnalyzer'
import Sidebar from './components/Sidebar'
import HomePage from './pages/HomePage'
import CoverLetterPage from './pages/CoverLetterPage'
import InterviewPrepPage from './pages/InterviewPrepPage'
import ResourcesPage from './pages/ResourcesPage'
import BlogPage from './pages/BlogPage'
import AuthModal from './components/AuthModal'
import CheckoutModal from './components/CheckoutModal'
import { supabase } from './lib/supabaseClient'
import { supabaseService } from './services/supabaseService'
import { mockApi } from './services/mockApi'

// Initialize PDF.js worker using Vite's native worker support
if (typeof window !== 'undefined') {
  try {
    const worker = new Worker(
      new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url),
      { type: 'module' }
    );
    pdfjsLib.GlobalWorkerOptions.workerPort = worker;
  } catch (e) {
    console.error("Failed to initialize PDF.js workerPort:", e);
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }
}

// ─── Brand ─────────────────────────────────────────────────────────────────
const B = {
  bg: '#080C24', bgCard: 'rgba(15,20,50,0.75)',
  primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
  textLight: '#F1F5F9', textMuted: '#94A3B8', textDim: '#64748B',
  success: '#4ADE80', warning: '#FCD34D', danger: '#FCA5A5',
  border: 'rgba(99,102,241,0.20)',
}

// ─── Motion presets ───────────────────────────────────────────────────────
const fadeUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } }
const stagger = { show: { transition: { staggerChildren: 0.08 } } }
const crd = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } } }

// ─── Roles & Steps ────────────────────────────────────────────────────────
const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'ML / AI Engineer', 'Software Intern']
const STEPS = ['Parsing resume structure', 'Running ATS compatibility filters', 'Matching JD keywords & skills', 'Scoring and generating feedback']

// ─── AI Persona (Strict Technical Recruiter) ─────────────────────────────
const AI_SYSTEM_PROMPT = {
  role: "ATS Engine Simulator & Junior Technical Recruiter",
  audience: "Students & Freshers",
  principles: ["Strict but fair", "Keyword relevance focused", "Content quality audit"],
  constraints: "Return structured JSON only. No explanations. No markdown. No commentary."
}

// ─── JD Keyword matching engine ───────────────────────────────────────────
const STOP = new Set(['with', 'that', 'have', 'this', 'will', 'your', 'from', 'they', 'been', 'about', 'more', 'also', 'into', 'than', 'then', 'them', 'some', 'when', 'just', 'like', 'each', 'over', 'such', 'their', 'these', 'those', 'which', 'would', 'could', 'should', 'shall', 'must', 'well', 'very', 'only', 'even', 'most', 'many', 'much', 'other', 'used', 'using', 'able', 'being', 'make', 'made', 'need', 'help', 'role', 'team', 'work', 'good', 'best', 'great', 'high', 'full', 'time', 'year', 'base', 'list', 'may', 'the', 'and', 'for', 'are', 'was', 'but', 'not', 'all', 'has', 'can', 'its', 'one', 'our', 'who', 'any'])

function extractKeywords(text) {
  if (!text) return []
  return [...new Set(
    text.toLowerCase()
      .replace(/[^a-z0-9\s+#.]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 4 && !STOP.has(w))
  )].slice(0, 80)
}

function computeMatch(resumeText, jdText, role, appMode = 'analyzer') {
  const jdKws = extractKeywords(jdText)
  const resLow = (resumeText || '').toLowerCase()

  // 1. Keyword Analysis (40%)
  const roleKws = {
    'Frontend Developer': ['react', 'javascript', 'css', 'html', 'typescript', 'responsive', 'component', 'browser', 'ite', 'webpack', 'dom', 'ui', 'ux', 'api', 'state', 'hooks', 'sass', 'tailwind', 'testing', 'jest', 'git'],
    'Backend Developer': ['node', 'python', 'java', 'api', 'rest', 'database', 'sql', 'server', 'express', 'spring', 'docker', 'cloud', 'scaling', 'mongodb', 'postgresql', 'redis', 'microservices', 'auth', 'jwt', 'git'],
    'Full Stack Developer': ['react', 'node', 'api', 'database', 'frontend', 'backend', 'javascript', 'typescript', 'mongodb', 'docker', 'aws', 'express', 'css', 'html', 'deployment', 'sql', 'git', 'ci/cd'],
    'Data Analyst': ['python', 'sql', 'excel', 'tableau', 'data', 'analysis', 'pandas', 'visualization', 'statistics', 'reporting', 'bi', 'cleaning', 'numpy', 'powerpoint', 'r', 'dashboards', 'metrics', 'kpi'],
    'ML / AI Engineer': ['python', 'machine', 'learning', 'tensorflow', 'pytorch', 'model', 'neural', 'data', 'sklearn', 'deep', 'nlp', 'vision', 'opencv', 'keras', 'prediction', 'statistics', 'gpu', 'cuda'],
    'Software Intern': ['python', 'java', 'javascript', 'github', 'problem', 'solving', 'algorithms', 'data', 'structures', 'learning', 'git', 'coding', 'debugging', 'testing', 'documentation', 'projects', 'basics'],
  }[role] || []

  const allRequired = appMode === 'checker' ? roleKws : [...new Set([...jdKws, ...roleKws])]
  const matched = allRequired.filter(kw => resLow.includes(kw))
  const missing = allRequired.filter(kw => !resLow.includes(kw))
  const keywordMatchScore = allRequired.length ? Math.min(100, Math.round((matched.length / allRequired.length) * 100)) : 70

  // 2. Section Structure (20%)
  const sections = {
    summary: /summary|objective|profile/i.test(resLow) ? (resLow.length > 500 ? "Present" : "Weak") : "Missing",
    skills: /skills|technologies|stack/i.test(resLow) ? (resLow.includes(',') || resLow.includes('\n') ? "Strong" : "Weak") : "Missing",
    projects: /projects|hackathon|built/i.test(resLow) ? (resLow.match(/projects|hackathon/i) && resLow.length > 800 ? "Strong" : "Weak") : "Missing",
    experience: /experience|internship|work|history/i.test(resLow) ? "Strong" : "Missing",
    education: /education|university|college|degree/i.test(resLow) ? "Strong" : "Missing",
  }
  const structureCount = Object.values(sections).filter(v => v === "Strong" || v === "Present").length
  const structureScore = Math.min(100, (structureCount / 5) * 100)

  // 3. Formatting Safety (20%)
  const formatting = {
    two_column_layout: resLow.includes('column') || (resLow.length < 1000 && resLow.includes('left') && resLow.includes('right')),
    tables_detected: resLow.includes('table') || resLow.includes('row') || resLow.includes('cell'),
    images_or_icons_detected: resLow.includes('icon') || resLow.includes('image') || resLow.includes('logo'),
    complex_formatting_detected: resLow.includes('graph') || resLow.includes('chart'),
  }
  let formattingScore = 100
  const riskNotes = []
  if (formatting.two_column_layout) { formattingScore -= 30; riskNotes.push("Multi-column layout detected — potential parsing risk.") }
  if (formatting.tables_detected) { formattingScore -= 20; riskNotes.push("Tables detected — may break text flow for some scanners.") }
  if (formatting.images_or_icons_detected) { formattingScore -= 10; riskNotes.push("Significant icon/image use detected.") }

  // 4. Content Quality (20%)
  const bullets = (resumeText || '').split(/[•\-\*]/).length
  const bulletQualityScore = Math.min(100, (bullets / 15) * 100)
  const projectStrengthScore = sections.projects === "Strong" ? 90 : 40
  const skillRelevanceScore = keywordMatchScore
  const issues_detected = []
  if (resLow.length < 500) issues_detected.push("Low content density")
  if (!resLow.match(/\d+%|\d+x/)) issues_detected.push("Lack of quantified results")
  const contentScore = Math.round((bulletQualityScore + projectStrengthScore + skillRelevanceScore) / 3)

  // Overall Calculation
  const overall_score = Math.round(
    (keywordMatchScore * 0.4) +
    (structureScore * 0.2) +
    (formattingScore * 0.2) +
    (contentScore * 0.2)
  )

  const verdict = overall_score >= 80 ? "Strong Match" : overall_score >= 55 ? "Moderate Match" : "Weak Match"
  const resume_safety = formattingScore >= 90 ? "ATS Safe" : formattingScore >= 70 ? "Formatting Risk" : "High Risk"

  return {
    overall_score,
    verdict,
    resume_safety,
    keyword_analysis: {
      total_keywords_required: allRequired.length,
      matched_keywords: matched.slice(0, 15),
      missing_keywords: missing.slice(0, 15),
      weak_mentions: [],
      keyword_match_score: keywordMatchScore
    },
    section_structure: {
      ...sections,
      structure_score: structureScore
    },
    formatting_safety: {
      ...formatting,
      formatting_score: formattingScore,
      risk_notes: riskNotes
    },
    content_quality: {
      project_strength_score: projectStrengthScore,
      skill_relevance_score: skillRelevanceScore,
      bullet_quality_score: bulletQualityScore,
      issues_detected,
      content_score: contentScore
    },
    improvement_roadmap: {
      high_priority_fixes: [
        missing[0] && `Add core skill: ${missing[0]}`,
        sections.experience === "Missing" && "Add Experience/Internship section",
        formattingScore < 70 && "Switch to a linear, single-column layout"
      ].filter(Boolean),
      medium_priority_fixes: [
        missing[1] && `Incorporate keyword: ${missing[1]}`,
        !resLow.match(/\d+%/) && "Quantify project impact with percentages",
      ].filter(Boolean),
      minor_tweaks: ["Optimize file naming", "Add LinkedIn profile if missing"]
    }
  }
}

function generateResults(resumeText, jdText, role, appMode = 'analyzer') {
  const audit = computeMatch(resumeText, jdText, role, appMode)
  return {
    ...audit,
    score: audit.overall_score,
    pct: audit.keyword_analysis.keyword_match_score,
    matched: audit.keyword_analysis.matched_keywords,
    missing: audit.keyword_analysis.missing_keywords,
    scoreLabel: audit.verdict + " — " + audit.resume_safety,
    improvements: [...audit.improvement_roadmap.high_priority_fixes, ...audit.improvement_roadmap.medium_priority_fixes],
    checklist: [
      { item: 'Section Structure', status: audit.section_structure.structure_score >= 80 ? 'passed' : 'needs-improvement' },
      { item: 'Formatting Safety', status: audit.formatting_safety.formatting_score >= 80 ? 'passed' : 'needs-improvement' },
      { item: 'Keyword Density', status: audit.keyword_analysis.keyword_match_score >= 60 ? 'passed' : 'missing' },
      { item: 'Content Quality', status: audit.content_quality.content_score >= 70 ? 'passed' : 'missing' },
    ],
    audit: {
      strictness: "High",
      recruiter_verdict: audit.overall_score >= 80 ? "Pass to Technical Interview" : audit.overall_score >= 60 ? "Requires Manual Review" : "Reject (Major Gaps)",
      formatting: audit.formatting_safety.formatting_score >= 80 ? "ATS-Safe (Linear)" : "Warn: Multi-column/Table detected",
      content_density: (resumeText || '').length > 1500 ? "Good" : "Thin"
    }
  }
}

const SECTION_FEEDBACK = [
  { section: 'Summary / Objective', icon: '📋', items: ['Keep it 2–3 lines max; recruiters scan fast', 'Mention the target role explicitly in line 1', 'Remove "I am a passionate developer" — show, don\'t tell'] },
  { section: 'Skills', icon: '⚡', items: ['Group skills: Languages · Frameworks · Tools · Cloud', 'List only skills you can back up in an interview', 'Add proficiency indicators for seniors; omit for freshers'] },
  { section: 'Projects', icon: '🚀', items: ['Lead with the problem solved, not the tech used', 'Add a GitHub/live link to every project', 'Use format: "Built [X] using [Y] that achieved [Z]"'] },
  { section: 'Experience / Internships', icon: '💼', items: ['Lead each bullet with a strong past-tense verb (Built, Optimized, Designed)', 'One quantified result per role minimum (e.g., "reduced API time by 40%")', 'Remove duties; replace with impact'] },
  { section: 'Education', icon: '🎓', items: ['Keep education short: Degree, Institution, Year, CGPA', 'Include relevant coursework only if directly needed by the JD', 'Hackathon/competition wins go here or in a separate Achievements section'] },
]

const ATS_TIPS = [
  { title: 'Linear Reading Order', text: 'ATS scanners read left-to-right, top-to-bottom. Avoid complex multi-column layouts that may mix your experience with your education.' },
  { title: 'Standard Section Headers', text: 'Use common titles like "Experience" or "Work History" instead of creative labels like "My Journey" to ensure correct classification.' },
  { title: 'ASCII Characters Only', text: 'Special icons, progress bars, and complex symbols often parse as garbage or "???" in legacy systems.' },
  { title: 'Contact Info Placement', text: 'Never put your email or phone in a Header/Footer. Scanners often ignore these areas entirely.' },
]

function Particles() {
  const dots = useMemo(() => Array.from({ length: 55 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: Math.random() * 3 + 1.2, delay: Math.random() * 5,
    dur: 6 + Math.random() * 8, opacity: 0.12 + Math.random() * 0.35,
    color: Math.random() > 0.5 ? '#6366F1' : '#06B6D4',
  })), [])
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', inset: 0, background: `
        radial-gradient(ellipse 80% 60% at 20% 20%,rgba(37,99,235,0.18) 0%,transparent 55%),
        radial-gradient(ellipse 60% 50% at 80% 10%,rgba(124,58,237,0.15) 0%,transparent 50%),
        radial-gradient(ellipse 50% 40% at 50% 90%,rgba(6,182,212,0.08) 0%,transparent 50%),
        linear-gradient(160deg,#0B1035 0%,#080C24 40%,#0D0A2E 100%)`}} />
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs>
          <pattern id="dotgrid" x="0" y="0" width="38" height="38" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="rgba(99,102,241,0.20)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dotgrid)" />
      </svg>
      {dots.map(d => (
        <motion.div key={d.id} style={{
          position: 'absolute', left: `${d.x}%`, top: `${d.y}%`,
          width: d.size, height: d.size, borderRadius: '50%', background: d.color,
          opacity: d.opacity, boxShadow: `0 0 ${d.size * 3}px ${d.color}`
        }}
          animate={{ y: [0, -22, 0, 14, 0], x: [0, 8, -8, 4, 0], opacity: [d.opacity, d.opacity * 1.8, d.opacity * 0.5, d.opacity * 1.4, d.opacity] }}
          transition={{ duration: d.dur, delay: d.delay, repeat: Infinity, ease: 'easeInOut' }} />
      ))}
    </div>
  )
}

function ScoreRing({ score }) {
  const r = 54, circ = 2 * Math.PI * r, offset = circ - (score / 100) * circ
  const color = score >= 80 ? '#4ADE80' : score >= 65 ? '#FCD34D' : score >= 50 ? '#FB923C' : '#FCA5A5'
  return (
    <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx="70" cy="70" r={r} stroke="rgba(99,102,241,0.20)" strokeWidth="12" fill="none" />
      <circle cx="70" cy="70" r={r} stroke={color} strokeWidth="12" fill="none"
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 8px ${color})` }} />
    </svg>
  )
}

function StatusBadge({ status }) {
  const m = {
    passed: { label: 'Passed', bg: 'rgba(22,163,74,0.18)', color: '#4ADE80', border: 'rgba(74,222,128,0.30)' },
    'needs-improvement': { label: 'Needs Work', bg: 'rgba(245,158,11,0.18)', color: '#FCD34D', border: 'rgba(252,211,77,0.30)' },
    missing: { label: 'Missing', bg: 'rgba(220,38,38,0.18)', color: '#FCA5A5', border: 'rgba(252,165,165,0.30)' },
  }
  const c = m[status] || m.missing
  return (
    <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0">
      <span style={{ background: c.color }} className="w-1.5 h-1.5 rounded-full" />
      {c.label}
    </span>
  )
}

function KeyPill({ word, type }) {
  const s = type === 'match'
    ? { bg: 'rgba(74,222,128,0.14)', color: '#4ADE80', border: 'rgba(74,222,128,0.30)' }
    : { bg: 'rgba(252,165,165,0.12)', color: '#FCA5A5', border: 'rgba(252,165,165,0.25)' }
  return (
    <span style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold">
      {type === 'match' ? '✓' : '✗'} {word}
    </span>
  )
}

function DarkTextarea({ value, onChange, placeholder, rows = 5 }) {
  return (
    <textarea rows={rows} value={value} onChange={onChange} placeholder={placeholder}
      className="w-full rounded-2xl resize-none text-sm transition-all focus:outline-none"
      style={{
        border: '1.5px solid rgba(99,102,241,0.25)', background: 'rgba(8,12,36,0.60)',
        color: '#E2E8F0', padding: '1rem 1.25rem', fontFamily: 'inherit'
      }}
      onFocus={e => { e.target.style.borderColor = 'rgba(99,102,241,0.70)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)' }}
      onBlur={e => { e.target.style.borderColor = 'rgba(99,102,241,0.25)'; e.target.style.boxShadow = 'none' }} />
  )
}

const ProtectedView = ({ user, children, onLoginClick }) => {
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 py-12 px-6">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-blue-500/10 rounded-[2.5rem] flex items-center justify-center text-5xl shadow-2xl ring-1 ring-blue-500/20">
          🔐
        </motion.div>
        <div className="space-y-3 max-w-sm">
          <h2 className="text-3xl font-black text-white tracking-tight">Access Restricted</h2>
          <p className="text-slate-400 font-medium leading-relaxed">
            Please sign in to unlock our professional AI career tools and start your journey.
          </p>
        </div>
        <div className="flex flex-col gap-4 w-full max-w-xs">
          <button onClick={onLoginClick}
            className="w-full py-4 rounded-2xl text-white font-black text-sm tracking-wide transition-all shadow-lg active:scale-95"
            style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)' }}>
            Sign In to CareerAI →
          </button>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center">
            Join 10,000+ Students Today
          </p>
        </div>
      </div>
    )
  }
  return children
}

export default function App() {
  const [activePage, setActivePage] = useState('home')
  const [user, setUser] = useState(null)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false)
  const [appMode, setAppMode] = useState('analyzer')
  const [screen, setScreen] = useState('input')
  const [role, setRole] = useState(ROLES[0])
  const [step, setStep] = useState(0)
  const [isUnlocked, setIsUnlocked] = useState(false) // Fallback for guest mode
  const [resumeText, setResumeText] = useState('')
  const [jdText, setJdText] = useState('')
  const [results, setResults] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [isParsing, setIsParsing] = useState(false)
  const fileRef = useRef()

  // Load session & Listen to changes on startup
  useEffect(() => {
    // 1. Initial Check
    supabaseService.getUser().then(u => {
      if (u) setUser(u)
    })

    // 2. Real-time changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        const u = await supabaseService.getUser()
        setUser(u)
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Derived Pro status
  const isPro = useMemo(() => user?.isPro || isUnlocked, [user, isUnlocked])

  const handleUpgrade = () => {
    if (!user) {
      setIsAuthModalOpen(true)
    } else {
      setIsCheckoutModalOpen(true)
    }
  }

  const handlePaymentSuccess = async () => {
    if (user) {
      await supabaseService.updateUserProStatus(user.id, true)
      const updated = await supabaseService.getUser()
      setUser(updated)
    }
  }

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsParsing(true)
    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer()
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
        let fullText = ""
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i)
          const textContent = await page.getTextContent()
          fullText += textContent.items.map(item => item.str).join(" ") + "\n"
        }
        setResumeText(fullText.trim())
      } else {
        const text = await file.text()
        setResumeText(text.trim())
      }
    } catch (err) {
      alert("Error parsing file. Try pasting manually.")
    } finally {
      setIsParsing(false)
      e.target.value = ""
    }
  }

  useEffect(() => {
    if (screen !== 'loading') return
    setStep(0)
    const id = setInterval(() => {
      setStep(prev => {
        if (prev >= STEPS.length - 1) {
          clearInterval(id)
          setTimeout(() => {
            setResults(generateResults(resumeText, jdText, role, appMode))
            setScreen('results')
          }, 500)
          return prev
        }
        return prev + 1
      })
    }, 1200)
    return () => clearInterval(id)
  }, [screen])

  const reset = () => { setScreen('input'); setIsUnlocked(false); setResults(null); setActiveTab('overview') }

  const R = results || {}
  const scoreColor = R.score >= 80 ? '#4ADE80' : R.score >= 65 ? '#FCD34D' : R.score >= 50 ? '#FB923C' : '#FCA5A5'

  return (
    <div className="flex bg-[#080C24] font-sans selection:bg-blue-500/30 selection:text-blue-200" style={{ color: B.textLight }}>
      <Particles />

      {/* ── Sidebar ── */}
      <Sidebar
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page)
          if (page === 'ats') { setAppMode('analyzer'); reset() }
          if (page === 'checker') { setAppMode('enhancv') }
          if (page === 'resume') { setAppMode('builder') }
        }}
        user={user}
        onLoginClick={() => setIsAuthModalOpen(true)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />

      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        user={user}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* ── Page Content ── */}
      <div className="flex-1 min-w-0 overflow-y-auto" style={{ position: 'relative', zIndex: 10 }}>
        <div className="max-w-5xl mx-auto px-6 pt-14 pb-24 md:pt-10">

          {/* Home Dashboard */}
          {activePage === 'home' && (
            <HomePage setActivePage={(page) => {
              setActivePage(page)
              if (page === 'ats') { setAppMode('analyzer'); reset() }
              if (page === 'checker') { setAppMode('enhancv'); reset() }
              if (page === 'resume') { setAppMode('builder') }
            }} />
          )}

          {/* AI Resume Generator */}
          {activePage === 'resume' && (
            <ProtectedView user={user} onLoginClick={() => setIsAuthModalOpen(true)}>
              <ResumeBuilder />
            </ProtectedView>
          )}

          {/* AI Cover Letter */}
          {activePage === 'cover' && (
            <ProtectedView user={user} onLoginClick={() => setIsAuthModalOpen(true)}>
              <CoverLetterPage />
            </ProtectedView>
          )}

          {/* Interview Prep */}
          {activePage === 'interview' && (
            <ProtectedView user={user} onLoginClick={() => setIsAuthModalOpen(true)}>
              <InterviewPrepPage />
            </ProtectedView>
          )}

          {/* Detailed Resources */}
          {activePage === 'resources' && <ResourcesPage />}

          {/* Career Growth Blog */}
          {activePage === 'blog' && <BlogPage />}

          {/* Resume Checker Pro (Enhancv-style) */}
          {activePage === 'checker' && (
            <ProtectedView user={user} onLoginClick={() => setIsAuthModalOpen(true)}>
              <ResumeAnalyzer user={user} onUpgradeClick={handleUpgrade} />
            </ProtectedView>
          )}

          {/* ATS Analyzer (Original Logic) */}
          {activePage === 'ats' && (
            <ProtectedView user={user} onLoginClick={() => setIsAuthModalOpen(true)}>
              <AnimatePresence mode="wait">
                {screen === 'input' && (
                  <motion.div key="input" variants={fadeUp} initial="hidden" animate="show" exit="hidden" className="space-y-12">
                    <header className="text-center space-y-5">
                      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase mb-2"
                        style={{ background: 'rgba(6,182,212,0.12)', color: B.cyan, border: `1px solid rgba(6,182,212,0.30)` }}>
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: B.cyan }}></span>
                          <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: B.cyan }}></span>
                        </span>
                        Professional Grade Analysis
                      </motion.div>
                      <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white">
                        Beat the <span style={{ color: B.primary }}>ATS</span>.<br />
                        Land the <span style={{ color: B.secondary }}>Job</span>.
                      </h1>
                      <p className="max-w-2xl mx-auto text-lg leading-relaxed font-medium" style={{ color: B.textMuted }}>
                        Professional ATS scoring for students and freshers. We analyze your resume against real-world recruiter filters and high-volume parsing engines.
                      </p>
                    </header>

                    <div className="card-glass p-8 sm:p-12 space-y-10">
                      <div className="grid lg:grid-cols-2 gap-10">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-black uppercase tracking-widest text-slate-400">Your Resume Content</label>
                            <button onClick={() => fileRef.current.click()} className="text-[10px] font-black uppercase tracking-widest transition-all p-2 rounded-lg"
                              style={{ background: 'rgba(37,99,235,0.12)', color: B.primary }}>
                              {isParsing ? 'Parsing...' : 'Upload PDF/Docx'}
                            </button>
                            <input ref={fileRef} type="file" onChange={handleFileSelect} className="hidden" />
                          </div>
                          <DarkTextarea value={resumeText} onChange={e => setResumeText(e.target.value)} rows={14} placeholder="Paste your resume content here..." />
                        </div>

                        <div className="space-y-4">
                          <label className="text-sm font-black uppercase tracking-widest text-slate-400">Target Role / Job Description</label>
                          <DarkTextarea value={jdText} onChange={e => setJdText(e.target.value)} rows={14} placeholder="Paste the job description (optional)..." />
                        </div>
                      </div>

                      <div className="space-y-6">
                        <label className="text-sm font-black uppercase tracking-widest text-slate-400 block text-center">Select Your Target Role Benchmark</label>
                        <div className="flex flex-wrap justify-center gap-3">
                          {ROLES.map(r => (
                            <button key={r} onClick={() => setRole(r)}
                              className="px-6 py-3 rounded-2xl text-xs font-black transition-all border-2"
                              style={{
                                background: role === r ? 'rgba(37,99,235,0.18)' : 'rgba(15,20,50,0.50)',
                                borderColor: role === r ? B.primary : 'rgba(99,102,241,0.15)',
                                color: role === r ? '#fff' : '#94A3B8',
                                boxShadow: role === r ? `0 0 20px rgba(37,99,235,0.25)` : 'none'
                              }}>
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>

                      <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                        onClick={() => { if (!resumeText) return alert("Please add resume content."); setScreen('loading'); }}
                        className="w-full py-5 rounded-3xl text-white font-black text-xl tracking-tight transition-all"
                        style={{ background: `linear-gradient(135deg,${B.primary},${B.secondary})`, boxShadow: '0 20px 40px rgba(37,99,235,0.35)' }}>
                        Analyze My Resume Benchmark →
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {screen === 'loading' && (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center min-h-[60vh] space-y-10">
                    <div className="loader-container relative">
                      <div className="loader-circle w-32 h-32 rounded-full border-[6px]" style={{ borderColor: 'rgba(37,99,235,0.12)', borderTopColor: B.primary }}></div>
                      <div className="absolute inset-0 flex items-center justify-center font-black text-2xl text-white">{Math.min(99, step * 25 + 10)}%</div>
                    </div>
                    <div className="text-center space-y-3">
                      <h2 className="text-3xl font-black text-white">{STEPS[step]}</h2>
                      <p className="font-bold uppercase tracking-[0.3em] text-[10px]" style={{ color: B.cyan }}>Junior Technical Recruiter Audit In Progress</p>
                    </div>
                    <div className="w-64 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(15,20,50,0.60)', border: `1px solid ${B.border}` }}>
                      <motion.div className="h-full" style={{ background: `linear-gradient(90deg,${B.primary},${B.secondary})` }}
                        initial={{ width: 0 }} animate={{ width: `${(step + 1) * 25}%` }} transition={{ duration: 0.8 }} />
                    </div>
                  </motion.div>
                )}

                {screen === 'results' && R.score && (
                  <motion.div key="results" variants={stagger} initial="hidden" animate="show" className="space-y-10">
                    {/* ── Summary Header ── */}
                    <div className="flex flex-col lg:flex-row gap-8">
                      <motion.div variants={crd} className="flex-1 card p-8 flex flex-col sm:flex-row items-center gap-10">
                        <div className="relative">
                          <ScoreRing score={R.score} />
                          <div className="absolute inset-0 flex flex-col items-center justify-center -mt-1">
                            <span className="text-3xl font-black text-white">{R.score}</span>
                            <span className="text-[10px] font-black tracking-widest text-slate-500">SCORE</span>
                          </div>
                        </div>
                        <div className="space-y-3 text-center sm:text-left">
                          <div className="flex items-center gap-2 justify-center sm:justify-start">
                            <StatusBadge status={R.score >= 80 ? 'passed' : R.score >= 65 ? 'needs-improvement' : 'missing'} />
                            <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">{role} BENCHMARK</span>
                          </div>
                          <h2 className="text-3xl font-black text-white tracking-tight">{R.scoreLabel}</h2>
                          <p className="text-sm font-medium leading-relaxed max-w-sm" style={{ color: B.textMuted }}>
                            Overall analysis: {R.verdict === 'Strong Match' ? 'You are in the top 10% of freshman applicants.' : 'Significant optimization required to bypass automated filters.'}
                          </p>
                        </div>
                      </motion.div>

                      <motion.div variants={crd} className="lg:w-80 card p-6 space-y-5">
                        <h3 className="font-black text-white text-sm uppercase tracking-widest">Recruiter Quick Audit</h3>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-500">Human Verdict</span>
                            <span className="text-xs font-black" style={{ color: B.primary }}>{R.audit?.recruiter_verdict || 'Manual Review'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-500">Formatting Safety</span>
                            <span className="text-xs font-black" style={{ color: B.success }}>{R.audit?.formatting || 'ATS Safe'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-500">Content Density</span>
                            <span className="text-xs font-black" style={{ color: B.cyan }}>{R.audit?.content_density || 'Good'}</span>
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* ── Dashboard Tabs ── */}
                    <motion.div variants={crd} className="space-y-6">
                      <div className="flex gap-2 p-1.5 rounded-2xl" style={{ background: 'rgba(15,20,50,0.60)', border: `1px solid ${B.border}` }}>
                        {['overview', 'feedback', 'checklist', 'ats'].map(t => (
                          <button key={t} onClick={() => setActiveTab(t)}
                            className="flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                            style={{
                              background: activeTab === t ? B.bgCard : 'transparent',
                              color: activeTab === t ? B.primary : B.textDim,
                              boxShadow: activeTab === t ? '0 4px 12px rgba(0,0,0,0.20)' : 'none'
                            }}>
                            {t === 'ats' ? 'ATS Audit' : t}
                          </button>
                        ))}
                      </div>

                      {/* Overview tab */}
                      {activeTab === 'overview' && (
                        <div className="grid lg:grid-cols-2 gap-6">
                          <div className="card p-8 space-y-6">
                            <div className="flex items-center justify-between">
                              <h3 className="font-black text-white uppercase tracking-widest text-sm">Keyword Intelligence</h3>
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-md" style={{ background: 'rgba(99,102,241,0.15)', color: B.primary }}>{R.pct}% Match Rate</span>
                            </div>
                            <div className="space-y-6">
                              <div className="space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Matched Strengths</p>
                                <div className="flex flex-wrap gap-2">
                                  {R.matched?.map((k, i) => <KeyPill key={i} word={k} type="match" />)}
                                </div>
                              </div>
                              <div className="space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Missing Critical Keywords</p>
                                <div className="flex flex-wrap gap-2">
                                  {R.missing?.map((k, i) => <KeyPill key={i} word={k} type="missing" />)}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="card-upgrade p-8 space-y-6">
                            <h3 className="font-black text-white uppercase tracking-widest text-sm text-center">Implementation Roadmap</h3>
                            <ol className="space-y-4">
                              {R.improvements?.map((audit, i) => (
                                <motion.li key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}
                                  className="flex items-start gap-4 p-4 rounded-2xl border transition-all hover:translate-x-1"
                                  style={{ background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(99,102,241,0.18)' }}>
                                  <span className="font-bold text-sm flex-shrink-0 mt-0.5" style={{ color: '#6366F1' }}>0{i + 1}</span>
                                  <span className="text-sm leading-relaxed" style={{ color: '#CBD5E1' }}>{audit}</span>
                                </motion.li>
                              ))}
                            </ol>
                          </div>
                        </div>
                      )}

                      {/* Feedback tab */}
                      {activeTab === 'feedback' && (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          {SECTION_FEEDBACK.map((f, i) => (
                            <motion.div key={i} variants={crd} className="card p-6 space-y-4 border transition-all hover:scale-[1.02]"
                              style={{ borderColor: 'rgba(99,102,241,0.10)' }}>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg">{f.icon}</span>
                                <span className="font-black text-xs uppercase tracking-widest text-white">{f.section}</span>
                              </div>
                              <ul className="space-y-3">
                                {f.items.map((it, j) => (
                                  <li key={j} className="text-xs leading-relaxed flex gap-2" style={{ color: B.textMuted }}>
                                    <span className="text-indigo-500 font-bold">•</span>
                                    {it}
                                  </li>
                                ))}
                              </ul>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {/* Checklist tab */}
                      {activeTab === 'checklist' && (
                        <div className="card p-6 space-y-4">
                          <h3 className="font-bold text-white">ATS Compatibility Checklist</h3>
                          <div className="space-y-4">
                            {R.checklist?.map((c, i) => (
                              <div key={i} className="flex items-center justify-between gap-4 pb-4"
                                style={{ borderBottom: i < R.checklist.length - 1 ? '1px solid rgba(99,102,241,0.12)' : 'none' }}>
                                <span className="text-sm font-medium" style={{ color: '#94A3B8' }}>{c.item}</span>
                                <StatusBadge status={c.status} />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ATS tab */}
                      {activeTab === 'ats' && (
                        <div className="space-y-6">
                          <div className="grid lg:grid-cols-2 gap-6">
                            <div className="card p-8 space-y-4 border border-indigo-900/30">
                              <h3 className="font-black text-white uppercase tracking-widest text-sm">Scanner Simulation</h3>
                              <div className="p-4 rounded-xl font-mono text-[10px] leading-relaxed max-h-64 overflow-y-auto"
                                style={{ background: 'black', color: '#4ADE80', border: '1px solid #166534' }}>
                                <div className="mb-2 text-indigo-400 font-bold">[SIMULATING ATS PARSE...]</div>
                                {(resumeText || "No content found").toUpperCase().replace(/\s+/g, ' ')}
                                <div className="mt-2 text-indigo-400 font-bold">[SCAN COMPLETE]</div>
                              </div>
                              <p className="text-[10px] text-slate-500 italic">This is how a technical scanner likely sees your raw text. Any glitches here will cause rejection.</p>
                            </div>

                            <div className="card p-8 space-y-6">
                              <div className="flex items-center justify-between">
                                <h3 className="font-black text-white uppercase tracking-widest text-sm">Formatting Risks</h3>
                                <span className="font-black text-xs" style={{ color: (R.formatting_safety?.formatting_score || 0) >= 80 ? B.success : B.danger }}>
                                  SCORE: {R.formatting_safety?.formatting_score || 0}/100
                                </span>
                              </div>
                              <div className="space-y-3">
                                {Object.entries(R.formatting_safety || {}).filter(([k]) => k !== 'formatting_score' && k !== 'risk_notes').map(([key, val]) => (
                                  <div key={key} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800">
                                    <span className="text-xs font-bold text-slate-400 capitalize">{key.replace(/_/g, ' ')}</span>
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded ${val ? 'bg-red-900/20 text-red-400' : 'bg-green-900/20 text-green-400'}`}>
                                      {val ? 'DETECTED' : 'SAFE'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-5">
                            {ATS_TIPS.map((tip, i) => (
                              <div key={i} className="p-5 rounded-2xl bg-blue-900/10 border border-blue-900/20 space-y-2">
                                <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest">{tip.title}</h4>
                                <p className="text-xs text-slate-400 leading-relaxed">{tip.text}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>

                    {/* Paywall */}
                    <div className="relative">
                      {!isPro && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          className="absolute inset-0 z-10 flex items-start justify-center pt-10 px-4">
                          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.35 }} className="card-upgrade p-8 sm:p-10 max-w-md w-full text-center space-y-5"
                            style={{ boxShadow: `0 0 0 2000px rgba(8,12,36,0.93),0 12px 56px rgba(124,58,237,0.30)` }}>
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto text-xl"
                              style={{ background: 'linear-gradient(135deg,#2563EB,#7C3AED)', boxShadow: '0 0 24px rgba(124,58,237,0.60)' }}>🔒</div>
                            <div className="space-y-2">
                              <h3 className="text-xl font-extrabold text-white">Unlock Full Report + PDF</h3>
                              <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>
                                {appMode === 'checker'
                                  ? `Get a detailed breakdown of your ATS score, precise formatting fixes, and a professional PDF report to beat any scanner.`
                                  : (jdText
                                    ? `Get your full JD match analysis, all missing keywords, and a downloadable PDF to share with mentors.`
                                    : `Get role-specific improvements, the complete ATS checklist, and a downloadable PDF report.`)}
                              </p>
                            </div>
                            <div className="rounded-2xl p-4" style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.40)' }}>
                              <p className="text-2xl font-extrabold" style={{ color: '#A78BFA' }}>₹299</p>
                              <p className="text-xs font-semibold mt-0.5" style={{ color: '#7C3AED', opacity: 0.85 }}>One-time · Instant access · No subscription</p>
                            </div>
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                              onClick={handleUpgrade}
                              className="w-full py-3.5 rounded-2xl text-white font-bold"
                              style={{ background: 'linear-gradient(135deg,#2563EB,#7C3AED)', boxShadow: '0 4px 20px rgba(124,58,237,0.55)' }}>
                              Unlock Full Report – ₹299
                            </motion.button>
                            <p className="text-xs" style={{ color: '#475569' }}>Student-friendly pricing · No recurring charges</p>
                          </motion.div>
                        </motion.div>
                      )}

                      <motion.div animate={{ filter: isPro ? 'blur(0px)' : 'blur(8px)', opacity: isPro ? 1 : 0.18 }}
                        transition={{ duration: 0.5 }} className={isPro ? '' : 'pointer-events-none select-none'}
                        style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {/* Quick fixes */}
                        <div className="card p-6 space-y-4">
                          <h3 className="font-bold text-white">⚡ Top 5 Quick Fixes (High Impact)</h3>
                          <div className="space-y-3">
                            {['Rename file: FirstName_LastName_Resume.pdf',
                              'Standardize all dates to "Month Year" format',
                              'Make LinkedIn URL clickable (hyperlink it)',
                              'Bold company/tool names in every bullet point',
                              'Remove high school info to save space for projects'].map((fix, i) => (
                                <div key={i} className="flex items-start gap-3">
                                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                                    style={{ background: 'rgba(74,222,128,0.20)' }}>
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>
                                  </div>
                                  <span className="text-sm leading-snug" style={{ color: '#94A3B8' }}>{fix}</span>
                                </div>
                              ))}
                          </div>
                        </div>
                        {isPro && (
                          <div className="flex flex-col sm:flex-row gap-4">
                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                              onClick={() => { setAppMode('builder'); setScreen('input'); }}
                              className="flex-1 py-3.5 rounded-2xl text-white font-bold"
                              style={{
                                background: 'linear-gradient(135deg,#10B981,#059669)',
                                boxShadow: '0 4px 20px rgba(16,185,129,0.35)'
                              }}>
                              🚀 Fix & Rebuild Resume with AI →
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={reset}
                              className="flex-1 py-3.5 rounded-2xl font-bold text-sm"
                              style={{ border: '1px solid rgba(99,102,241,0.25)', color: '#94A3B8', background: 'rgba(15,20,50,0.50)' }}>
                              {appMode === 'checker' ? 'Check' : 'Analyze'} Another Resume
                            </motion.button>
                          </div>
                        )}
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </ProtectedView>
          )}
        </div> {/* End max-w-5xl */}

        {/* ── Footer ── */}
        <footer style={{ borderTop: '1px solid rgba(99,102,241,0.15)', background: 'rgba(8,12,36,0.80)', backdropFilter: 'blur(12px)', marginTop: '5rem', position: 'relative', zIndex: 1 }}>
          <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#2563EB,#7C3AED)' }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16h16V8z" /></svg>
              </div>
              <span className="text-sm font-bold text-white">ATS Analyzer</span>
            </div>
            <p className="text-xs font-medium" style={{ color: '#475569' }}>© 2025 ATS Analyzer for Students & Freshers</p>
            <div className="flex gap-5 text-xs font-semibold" style={{ color: '#475569' }}>
              {['Privacy', 'Terms', 'Help'].map(l => (<a key={l} href="#" className="hover:text-slate-300 transition-colors">{l}</a>))}
            </div>
          </div>
        </footer>
      </div> {/* End flex-1 container */}
    </div> /* End outer flex container */
  )
}
