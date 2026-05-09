import { motion } from 'framer-motion'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    textLight: '#F1F5F9', textMuted: '#94A3B8', textDim: '#64748B',
    border: 'rgba(99,102,241,0.20)', bgCard: 'rgba(15,20,50,0.75)',
}

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }
const stagger = { show: { transition: { staggerChildren: 0.08 } } }

const ARTICLES = [
    {
        id: 1,
        title: 'Beyond the Application: Why Networking is Your Secret Weapon',
        category: 'Networking',
        date: 'March 6, 2024',
        readTime: '5 min read',
        excerpt: 'Learn how to leverage LinkedIn and alumni networks to find hidden job opportunities that never make it to public boards.',
        image: '🔗'
    },
    {
        id: 2,
        title: 'The Growth Mindset: Turning Rejections into Launchpads',
        category: 'Personal Development',
        date: 'March 4, 2024',
        readTime: '4 min read',
        excerpt: 'Job hunting is tough. We explore psychological strategies to maintain your motivation and learn from every "No".',
        image: '📈'
    },
    {
        id: 3,
        title: 'Technical Excellence: Building a Portfolio That Speaks for Itself',
        category: 'Engineering',
        date: 'March 1, 2024',
        readTime: '7 min read',
        excerpt: 'A list of 10 is better than a list of 100. How to choose the right projects to showcase your technical depth to recruiters.',
        image: '🛠️'
    },
    {
        id: 4,
        title: 'From Student to Professional: Navigating the First 90 Days',
        category: 'Office Alpha',
        date: 'Feb 25, 2024',
        readTime: '6 min read',
        excerpt: 'You got the job—now what? Tips on office etiquette, asking the right questions, and making a lasting first impression.',
        image: '💼'
    }
]

export default function BlogPage() {
    return (
        <motion.div initial="hidden" animate="show" variants={stagger} className="space-y-12 py-4">
            {/* Header */}
            <motion.header variants={fadeUp} className="text-left space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
                        style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' }}>📈</div>
                    <div className="flex-1">
                        <h1 className="text-2xl font-black text-white uppercase tracking-tight">Career Growth Blog</h1>
                        <p className="text-xs" style={{ color: B.textDim }}>Thorough guides to grow and excel in your professional career</p>
                    </div>
                    <div className="hidden sm:flex gap-2">
                        {['All', 'Strategy', 'Tips', 'Stories'].map(tag => (
                            <span key={tag} className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-slate-800 text-slate-500 hover:text-cyan-400 hover:border-cyan-400 transition-colors cursor-pointer">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </motion.header>

            {/* Featured Post Area */}
            <motion.div variants={fadeUp} className="group relative rounded-[2rem] p-8 sm:p-12 overflow-hidden flex flex-col justify-end min-h-[350px] cursor-pointer"
                style={{ background: 'rgba(15,20,50,0.60)', border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>
                <div className="absolute top-0 left-0 w-full h-full opacity-20 group-hover:opacity-30 transition-opacity"
                    style={{ background: `linear-gradient(45deg, ${B.primary}, ${B.secondary}, ${B.cyan})` }}></div>

                <div className="relative space-y-4 max-w-2xl">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400 bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/30">
                        Featured Article
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                        The 2024 State of Tech Hiring: What Students Need to Know
                    </h2>
                    <p className="text-base text-slate-300 leading-relaxed">
                        Industry trends are shifting. We interviewed 50 technical recruiters to understand what they are looking for in fresh graduates this year.
                    </p>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                        <span>March 6, 2024</span>
                        <span>•</span>
                        <span>12 min read</span>
                    </div>
                </div>
            </motion.div>

            {/* Grid */}
            <motion.div variants={stagger} className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
                {ARTICLES.map(post => (
                    <motion.div key={post.id} variants={fadeUp} whileHover={{ y: -6 }}
                        className="group flex flex-col p-6 rounded-3xl space-y-4 transition-all"
                        style={{ background: B.bgCard, border: `1px solid ${B.border}`, backdropFilter: 'blur(12px)' }}>

                        <div className="flex items-start justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl border border-white/5 group-hover:border-cyan-400/30 transition-colors">
                                {post.image}
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">
                                {post.category}
                            </span>
                        </div>

                        <div className="flex-1 space-y-2">
                            <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">{post.title}</h3>
                            <p className="text-sm leading-relaxed text-slate-400 line-clamp-2">{post.excerpt}</p>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                            <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                <span>{post.date}</span>
                                <span>•</span>
                                <span>{post.readTime}</span>
                            </div>
                            <button className="text-xs font-black text-cyan-400 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                                Read More →
                            </button>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Subscribe CTA */}
            <motion.div variants={fadeUp} className="p-10 rounded-[2.5rem] text-center space-y-6"
                style={{ background: `linear-gradient(135deg,rgba(37,99,235,0.1),rgba(124,58,237,0.1))`, border: `1px solid rgba(99,102,241,0.25)` }}>
                <h3 className="text-2xl font-black text-white">Join 5,000+ Students Tracking Growth</h3>
                <p className="text-sm text-slate-400 max-w-lg mx-auto">
                    Weekly career tips, networking templates, and technical deep-dives delivered straight to your inbox.
                </p>
                <div className="flex gap-2 max-w-md mx-auto">
                    <input type="email" placeholder="Email address" className="flex-1 bg-slate-900/50 border border-slate-800 rounded-xl px-4 text-sm focus:border-cyan-400 outline-none" />
                    <button className="px-6 py-3 rounded-xl bg-cyan-600 text-white font-black text-sm hover:bg-cyan-500 transition-all">Join</button>
                </div>
            </motion.div>
        </motion.div>
    )
}
