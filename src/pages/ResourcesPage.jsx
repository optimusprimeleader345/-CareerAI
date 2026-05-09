import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    textLight: '#F1F5F9', textMuted: '#94A3B8', textDim: '#64748B',
    border: 'rgba(99,102,241,0.20)', bgCard: 'rgba(15,20,50,0.75)',
}

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

const RESOURCE_DATA = {
    resume: {
        title: 'Resume Mastery',
        desc: 'Detailed guides on writing, formatting, and optimizing a resume for modern ATS.',
        sections: [
            {
                title: 'The ATS Checklist',
                items: [
                    'Use standard headers: Work Experience, Education, Skills.',
                    'Stick to PDF or DOCX format.',
                    'Avoid tables, images, or "skill bars" which confuse parsers.',
                    'Use a single-column layout for maximum compatibility.',
                    'Include keywords from the specific job description.'
                ]
            },
            {
                title: 'Power Verbs for Impact',
                items: [
                    'Led, Optimized, Spearheaded, Architected, Refactored, Accelerated.',
                    'Focus on measurable results: "Increased efficiency by 20%" vs "Worked on a team".',
                    'Quantify your bullet points with numbers ($ , %, #).'
                ]
            }
        ]
    },
    cover: {
        title: 'Cover Letter Structure',
        desc: 'In-depth guides on writing and structuring a cover letter that gets read.',
        sections: [
            {
                title: 'The 3-Part Hook',
                items: [
                    'The Opening: Mention the role and your excitement.',
                    'The Body: Match 2 specific JD requirements to your achievements.',
                    'The Close: Call to action—request an interview.'
                ]
            },
            {
                title: 'Tone Selection',
                items: [
                    'Professional: Best for Finance, Law, or Corporate roles.',
                    'Confident/Creative: Best for Startups, Design, or Ad agencies.',
                    'Short: Great for LinkedIn or quick follow-up applications.'
                ]
            }
        ]
    },
    interview: {
        title: 'Interview Strategy',
        desc: 'Professional guides on acing a job interview with confidence and clarity.',
        sections: [
            {
                title: 'Mastering the STAR Method',
                items: [
                    'S (Situation): Set the scene concisely.',
                    'T (Task): Explain the challenge you faced.',
                    'A (Action): Describe exactly what YOU did.',
                    'R (Result): The happy ending with data if possible.'
                ]
            },
            {
                title: 'The "Unanswerable" Questions',
                items: [
                    '"Tell me about a time you failed": Focus on what you learned.',
                    '"Why should we hire you?": Connect your skills to their current pain points.',
                    'Research the company mission before you step into the room.'
                ]
            }
        ]
    }
}

export default function ResourcesPage() {
    const [tab, setTab] = useState('resume')

    return (
        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1 } } }} className="space-y-10 py-4">
            {/* Header */}
            <motion.header variants={fadeUp} className="space-y-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
                        style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>📚</div>
                    <div>
                        <h1 className="text-2xl font-black text-white uppercase tracking-tight">Career Resources</h1>
                        <p className="text-xs" style={{ color: B.textDim }}>Expert guides to polish your application</p>
                    </div>
                </div>
            </motion.header>

            {/* Tabs */}
            <motion.div variants={fadeUp} className="flex gap-2 p-1.5 rounded-2xl w-fit mx-auto sm:mx-0" style={{ background: 'rgba(8,12,36,0.60)', border: `1px solid ${B.border}` }}>
                {Object.keys(RESOURCE_DATA).map(t => (
                    <button key={t} onClick={() => setTab(t)}
                        className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                        style={{
                            background: tab === t ? 'linear-gradient(135deg,#2563EB,#7C3AED)' : 'transparent',
                            color: tab === t ? '#FFF' : '#64748B',
                            boxShadow: tab === t ? '0 4px 12px rgba(37,99,235,0.25)' : 'none'
                        }}>
                        {t}
                    </button>
                ))}
            </motion.div>

            {/* Content */}
            <AnimatePresence mode="wait">
                <motion.div key={tab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    className="grid lg:grid-cols-2 gap-8 items-start">

                    <div className="space-y-6">
                        <div className="space-y-3">
                            <h2 className="text-3xl font-black text-white">{RESOURCE_DATA[tab].title}</h2>
                            <p className="text-base leading-relaxed" style={{ color: B.textMuted }}>{RESOURCE_DATA[tab].desc}</p>
                        </div>

                        <div className="space-y-4">
                            {RESOURCE_DATA[tab].sections.map((sec, i) => (
                                <div key={i} className="rounded-3xl p-6 space-y-4" style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
                                    <h3 className="font-black text-sm uppercase tracking-widest text-[#FFF] border-b pb-3" style={{ borderColor: B.border }}>{sec.title}</h3>
                                    <ul className="space-y-3">
                                        {sec.items.map((item, j) => (
                                            <li key={j} className="flex gap-3 text-sm leading-relaxed" style={{ color: B.textMuted }}>
                                                <span className="text-blue-500 font-bold">•</span>
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Visual Card / Summary Panel */}
                    <div className="sticky top-10 space-y-6">
                        <div className="rounded-3xl p-8 space-y-6 text-center"
                            style={{ background: `linear-gradient(135deg,rgba(37,99,235,0.1),rgba(124,58,237,0.1))`, border: `1px solid rgba(99,102,241,0.25)` }}>
                            <div className="text-6xl mb-4">
                                {tab === 'resume' ? '📝' : tab === 'cover' ? '📨' : '🎙️'}
                            </div>
                            <h3 className="text-xl font-bold text-white">Pro Tip for {tab.charAt(0).toUpperCase() + tab.slice(1)}s</h3>
                            <p className="text-sm italic leading-relaxed" style={{ color: B.textMuted }}>
                                {tab === 'resume' && '"Consistency is key. Use the same font and sizing for all headers to ensure the ATS sees a professional structure."'}
                                {tab === 'cover' && '"Never copy a template word-for-word. Personalizing just one sentence about the company doubles your response rate."'}
                                {tab === 'interview' && '"Always have 3 questions ready for the interviewer. It shows you are thinking about the future, not just the test."'}
                            </p>
                            <button className="w-full py-3.5 rounded-2xl text-white font-bold text-sm transition-all"
                                style={{ background: 'linear-gradient(135deg,#2563EB,#7C3AED)', boxShadow: '0 8px 16px rgba(37,99,235,0.30)' }}>
                                Download Detailed Checklist (PDF)
                            </button>
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </motion.div>
    )
}
