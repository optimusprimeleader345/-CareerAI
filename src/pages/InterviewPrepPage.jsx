import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    success: '#4ADE80', warning: '#FCD34D',
    textMuted: '#94A3B8', textDim: '#64748B',
    border: 'rgba(99,102,241,0.20)', bgCard: 'rgba(15,20,50,0.75)',
}

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } }
const stagger = { show: { transition: { staggerChildren: 0.06 } } }

const QUESTION_BANK = {
    'Software Engineer': {
        Technical: [
            { q: 'Explain the difference between REST and GraphQL.', tip: 'Focus on use cases: REST for simple CRUD, GraphQL for flexible data fetching. Mention over-fetching and under-fetching problems.' },
            { q: 'What is the time complexity of binary search?', tip: 'O(log n). Explain that each step halves the search space. Give an example with an array of 1000 taking 10 steps.' },
            { q: "How does JavaScript's event loop work?", tip: 'Call stack, Web APIs, Callback queue, and the Event loop that picks tasks from queue when stack is empty. Mention the Promise microtask queue.' },
            { q: 'Explain SOLID principles.', tip: 'Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion. Give one real-world example for each.' },
            { q: 'What is the difference between SQL and NoSQL databases?', tip: 'SQL: structured, ACID, relational. NoSQL: flexible schema, horizontal scale. SQL for transactions, NoSQL for big unstructured data.' },
        ],
        Behavioral: [
            { q: 'Tell me about a time you debugged a difficult bug.', tip: 'Use STAR method. Focus on your systematic approach: reproduce, isolate, check logs, write test, fix, verify.' },
            { q: 'How do you handle tight deadlines?', tip: 'Mention prioritization, communication with stakeholders, and breaking work into small deliverable chunks.' },
            { q: 'Describe a project you are most proud of.', tip: 'Pick a project with measurable impact. Mention the problem, your approach, tech stack, and the outcome.' },
        ],
        HR: [
            { q: 'Why do you want to work here?', tip: 'Research the company. Mention a specific product, mission, or team you admire. Connect it to your career goals.' },
            { q: 'Where do you see yourself in 5 years?', tip: 'Be ambitious but realistic. Show growth mindset: deeper technical expertise, leading projects, mentoring others.' },
            { q: 'What is your biggest weakness?', tip: 'Pick a real weakness you are actively improving. For example: "I used to avoid asking for help, now I proactively sync with my team."' },
        ],
    },
    'Data Analyst': {
        Technical: [
            { q: 'What is the difference between INNER JOIN and LEFT JOIN?', tip: 'INNER JOIN: only matching rows from both tables. LEFT JOIN: all rows from left + matching rows from right. Visualize with a Venn diagram.' },
            { q: 'How do you handle missing data in a dataset?', tip: 'Options: drop rows, impute with mean/median/mode, use ML imputation, or flag as a separate category. Explain trade-offs.' },
            { q: 'What is the difference between correlation and causation?', tip: 'Correlation: variables move together. Causation: one causes the other. Use the ice cream and drowning analogy to explain.' },
            { q: 'Explain the normal distribution.', tip: 'Bell curve, symmetric around mean, with the 68-95-99.7 rule. Applies to heights, test scores, and measurement errors.' },
        ],
        Behavioral: [
            { q: 'Tell me about an insight you uncovered from data.', tip: 'Describe a specific analysis. State the business question, data used, insight found, and the action the team took.' },
            { q: 'How do you present findings to non-technical stakeholders?', tip: 'Emphasize the "so what" over "how". Use simple charts, avoid jargon, lead with the insight then show the evidence.' },
        ],
        HR: [
            { q: 'Why data analytics?', tip: 'Connect your passion to real examples. Mention a dataset you explored or a business problem you solved.' },
            { q: 'What tools are you most comfortable with?', tip: 'Mention Python/R, SQL, Excel, Tableau/Power BI. Be honest about proficiency levels and highlight projects where you used them.' },
        ],
    },
    'Frontend Developer': {
        Technical: [
            { q: 'What is the virtual DOM and how does React use it?', tip: 'Virtual DOM is an in-memory copy of the real DOM. React diffs old vs. new (reconciliation) and only updates changed parts.' },
            { q: 'Explain CSS specificity.', tip: 'Order: inline styles > ID selectors > class selectors > element selectors. Mention that !important overrides everything (use sparingly).' },
            { q: 'What is lazy loading and why does it matter?', tip: 'Loading resources only when needed. Reduces initial bundle size, improves page load speed, and better LCP scores.' },
            { q: 'Difference between useMemo and useCallback?', tip: 'useMemo memoizes a computed value. useCallback memoizes a function reference. Both prevent unnecessary recalculations.' },
        ],
        Behavioral: [
            { q: 'Describe a challenging UI problem you solved.', tip: 'Focus on the complexity, your thought process, the solution, and how it improved UX. Mention cross-browser issues.' },
        ],
        HR: [
            { q: 'How did you learn frontend development?', tip: 'Mention structured learning (courses, college) and self-practice (projects, open source, daily coding). Show proactiveness.' },
            { q: 'What is your favorite frontend framework and why?', tip: 'Pick one you know well. Justify with performance, ecosystem, community, and your personal experience with it.' },
        ],
    },
    'UI/UX Designer': {
        Technical: [
            { q: 'Walk me through your design process.', tip: 'Empathize, Define, Ideate, Prototype, Test. Give an example from a project and mention user research and iteration.' },
            { q: 'How do you balance aesthetics with usability?', tip: 'Usability first, aesthetics enhance it. Use design principles: visual hierarchy, contrast, whitespace. Mention accessibility (WCAG).' },
            { q: 'What tools do you use for designing and prototyping?', tip: 'Figma is the industry standard. Mention components, auto-layout, prototyping, design systems, and user testing tools.' },
        ],
        Behavioral: [
            { q: 'Tell me about a design decision you had to defend.', tip: 'Pick a decision backed by user research data. Explain how you communicated it clearly to stakeholders.' },
        ],
        HR: [
            { q: 'How do you take design feedback?', tip: 'Separate feedback on the goal vs. the execution. Ask clarifying questions to understand the user concern behind feedback.' },
        ],
    },
    'Product Manager': {
        Technical: [
            { q: 'How do you prioritize features on a roadmap?', tip: 'Use frameworks like RICE (Reach, Impact, Confidence, Effort) or MoSCoW. Balance user value with business impact and dev effort.' },
            { q: 'How would you define success for a new feature?', tip: 'Define KPIs upfront: adoption rate, retention, NPS impact, or revenue. Set a baseline and a measurable target before launch.' },
        ],
        Behavioral: [
            { q: 'Tell me about a product decision that failed and what you learned.', tip: 'Be honest. Explain what you expected, what happened, how you tracked it, and how the learning shaped your next decision.' },
            { q: 'How do you align engineering, design, and business stakeholders?', tip: 'Shared documents, regular syncs, focusing everyone on user problems not solutions, and clear OKRs.' },
        ],
        HR: [
            { q: 'Why product management?', tip: 'Connect your cross-functional interest and empathy with your analytical skills. Mention a product you love and what you would improve.' },
        ],
    },
}

const ROLE_LIST = Object.keys(QUESTION_BANK)

export default function InterviewPrepPage() {
    const [selectedRole, setSelectedRole] = useState(ROLE_LIST[0])
    const [activeCategory, setActiveCategory] = useState('Technical')
    const [openIndex, setOpenIndex] = useState(null)
    const [practiceMode, setPracticeMode] = useState(false)
    const [practiceQuestions, setPracticeQuestions] = useState([])
    const [practiceIndex, setPracticeIndex] = useState(0)
    const [showAnswer, setShowAnswer] = useState(false)

    const categories = Object.keys(QUESTION_BANK[selectedRole] || {})
    const questions = QUESTION_BANK[selectedRole]?.[activeCategory] || []

    const startPractice = () => {
        const all = Object.values(QUESTION_BANK[selectedRole]).flat()
        const shuffled = [...all].sort(() => Math.random() - 0.5).slice(0, 5)
        setPracticeQuestions(shuffled)
        setPracticeIndex(0)
        setShowAnswer(false)
        setPracticeMode(true)
    }

    return (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8 py-2">
            {/* Header */}
            <motion.div variants={fadeUp} className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
                        style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)' }}>
                        {'💡'}
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-white">Interview Prep Hub</h1>
                        <p className="text-xs" style={{ color: B.textDim }}>Role-specific questions with sample answer tips</p>
                    </div>
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={startPractice}
                    className="px-5 py-2.5 rounded-2xl text-white font-black text-sm"
                    style={{ background: 'linear-gradient(135deg,#F59E0B,#EF4444)', boxShadow: '0 4px 16px rgba(245,158,11,0.30)' }}>
                    Practice Mode (Random 5)
                </motion.button>
            </motion.div>

            {/* Practice Mode */}
            <AnimatePresence>
                {practiceMode && practiceQuestions.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                        className="rounded-3xl p-8 space-y-6"
                        style={{ background: 'linear-gradient(135deg,rgba(245,158,11,0.10),rgba(239,68,68,0.08))', border: '1px solid rgba(245,158,11,0.25)' }}>
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-widest" style={{ color: '#F59E0B' }}>
                                Practice Mode — Question {practiceIndex + 1} of {practiceQuestions.length}
                            </span>
                            <button onClick={() => setPracticeMode(false)} className="text-xs font-bold" style={{ color: B.textDim }}>Exit</button>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(245,158,11,0.12)' }}>
                            <motion.div className="h-full rounded-full" style={{ background: '#F59E0B' }}
                                animate={{ width: `${((practiceIndex + 1) / practiceQuestions.length) * 100}%` }}
                                transition={{ duration: 0.4 }} />
                        </div>
                        <p className="text-xl font-black text-white leading-snug">{practiceQuestions[practiceIndex].q}</p>
                        <AnimatePresence>
                            {showAnswer && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                    className="p-4 rounded-2xl" style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.20)' }}>
                                    <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: B.success }}>Sample Answer Tip</p>
                                    <p className="text-sm leading-relaxed" style={{ color: B.textMuted }}>{practiceQuestions[practiceIndex].tip}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <div className="flex gap-3">
                            <button onClick={() => setShowAnswer(a => !a)}
                                className="px-4 py-2 rounded-xl text-xs font-black"
                                style={{ background: 'rgba(74,222,128,0.12)', color: B.success, border: '1px solid rgba(74,222,128,0.20)' }}>
                                {showAnswer ? 'Hide Tip' : 'Show Tip'}
                            </button>
                            {practiceIndex < practiceQuestions.length - 1 ? (
                                <button onClick={() => { setPracticeIndex(i => i + 1); setShowAnswer(false) }}
                                    className="px-4 py-2 rounded-xl text-xs font-black"
                                    style={{ background: 'rgba(37,99,235,0.15)', color: '#60A5FA', border: '1px solid rgba(37,99,235,0.25)' }}>
                                    Next Question
                                </button>
                            ) : (
                                <button onClick={() => setPracticeMode(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-black"
                                    style={{ background: 'rgba(74,222,128,0.15)', color: B.success, border: '1px solid rgba(74,222,128,0.25)' }}>
                                    Complete!
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Role Selector */}
            <motion.div variants={fadeUp} className="flex flex-wrap gap-2">
                {ROLE_LIST.map(r => (
                    <button key={r} onClick={() => { setSelectedRole(r); setActiveCategory('Technical'); setOpenIndex(null) }}
                        className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
                        style={{
                            background: selectedRole === r ? 'rgba(37,99,235,0.18)' : 'rgba(15,20,50,0.60)',
                            color: selectedRole === r ? '#60A5FA' : B.textMuted,
                            border: `1px solid ${selectedRole === r ? 'rgba(37,99,235,0.40)' : B.border}`,
                        }}>
                        {r}
                    </button>
                ))}
            </motion.div>

            {/* Category Tabs */}
            <motion.div variants={fadeUp} className="flex gap-2 p-1.5 rounded-2xl"
                style={{ background: 'rgba(15,20,50,0.60)', border: `1px solid ${B.border}`, width: 'fit-content' }}>
                {categories.map(cat => (
                    <button key={cat} onClick={() => { setActiveCategory(cat); setOpenIndex(null) }}
                        className="px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                        style={{
                            background: activeCategory === cat ? B.bgCard : 'transparent',
                            color: activeCategory === cat ? '#60A5FA' : B.textDim,
                        }}>
                        {cat === 'Technical' ? '💻' : cat === 'Behavioral' ? '🤝' : '🏢'} {cat}
                    </button>
                ))}
            </motion.div>

            {/* Q&A Accordion */}
            <motion.div variants={stagger} className="space-y-3">
                {questions.map((item, i) => (
                    <motion.div key={i} variants={fadeUp}
                        className="rounded-2xl overflow-hidden"
                        style={{ background: B.bgCard, border: `1px solid ${openIndex === i ? 'rgba(37,99,235,0.35)' : B.border}`, backdropFilter: 'blur(12px)' }}>
                        <button
                            className="w-full text-left px-6 py-4 flex items-start justify-between gap-4"
                            onClick={() => setOpenIndex(openIndex === i ? null : i)}>
                            <div className="flex items-start gap-3">
                                <span className="text-xs font-black mt-0.5 flex-shrink-0 w-5" style={{ color: B.primary }}>Q{i + 1}</span>
                                <span className="text-sm font-bold text-white leading-snug">{item.q}</span>
                            </div>
                            <span className="text-lg flex-shrink-0" style={{ color: B.textDim }}>
                                {openIndex === i ? '▴' : '▾'}
                            </span>
                        </button>
                        <AnimatePresence>
                            {openIndex === i && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25 }} className="overflow-hidden">
                                    <div className="px-6 pb-5 pt-0">
                                        <div className="p-4 rounded-xl" style={{ background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.12)' }}>
                                            <p className="text-[10px] font-black uppercase tracking-widest mb-2" style={{ color: B.primary }}>Answer Tip</p>
                                            <p className="text-sm leading-relaxed" style={{ color: B.textMuted }}>{item.tip}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </motion.div>

            {/* Footer tip */}
            <motion.div variants={fadeUp} className="text-center py-4">
                <p className="text-xs" style={{ color: B.textDim }}>
                    Use the <strong style={{ color: '#F59E0B' }}>STAR method</strong> (Situation, Task, Action, Result) for all behavioral questions.
                </p>
            </motion.div>
        </motion.div>
    )
}
