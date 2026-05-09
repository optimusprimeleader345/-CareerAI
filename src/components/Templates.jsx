import React from 'react';

// ─── Shared Layout Styles (ATS Safe) ──────────────────────────────────────
const cls = {
    sectionTitle: "text-base font-bold border-b border-gray-300 pb-1 mb-2 uppercase tracking-wide",
    name: "text-3xl font-extrabold text-center mb-1",
    contact: "text-xs text-center mb-4 text-gray-700",
    entryTitle: "flex justify-between font-bold text-sm",
    entrySubtitle: "flex justify-between italic text-xs text-gray-600 mb-1",
    bullets: "list-disc pl-5 text-sm space-y-1 text-gray-800",
};

// ─── Template A: ATS Classic ──────────────────────────────────────────────
export const TemplateClassic = ({ data }) => {
    if (!data) return null;
    return (
        <div className="bg-white p-10 text-black shadow-sm" style={{ minHeight: '11in', width: '8.5in', margin: '0 auto', color: '#000' }}>
            <h1 className={cls.name}>{data.name}</h1>
            <div className={cls.contact}>
                {data.email} | {data.phone} | {data.linkedin} | {data.location}
            </div>

            <section className="mb-5">
                <h2 className={cls.sectionTitle}>Summary</h2>
                <p className="text-sm leading-relaxed">{data.summary}</p>
            </section>

            <section className="mb-5">
                <h2 className={cls.sectionTitle}>Skills</h2>
                <p className="text-sm">{data.skills.join(' • ')}</p>
            </section>

            <section className="mb-5">
                <h2 className={cls.sectionTitle}>Experience</h2>
                {data.experience.map((exp, i) => (
                    <div key={i} className="mb-3">
                        <div className={cls.entryTitle}>
                            <span>{exp.role}</span>
                            <span>{exp.duration}</span>
                        </div>
                        <div className={cls.entrySubtitle}>
                            <span>{exp.company}</span>
                            <span>{exp.location}</span>
                        </div>
                        <ul className={cls.bullets}>
                            {exp.bullets.map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                    </div>
                ))}
            </section>

            <section className="mb-5">
                <h2 className={cls.sectionTitle}>Projects</h2>
                {data.projects.map((proj, i) => (
                    <div key={i} className="mb-3">
                        <div className={cls.entryTitle}>
                            <span>{proj.title}</span>
                            <span>{proj.date}</span>
                        </div>
                        <ul className={cls.bullets}>
                            {proj.bullets.map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                    </div>
                ))}
            </section>

            <section className="mb-5">
                <h2 className={cls.sectionTitle}>Education</h2>
                <div className={cls.entryTitle}>
                    <span>{data.education.degree}</span>
                    <span>{data.education.year}</span>
                </div>
                <div className={cls.entrySubtitle}>
                    <span>{data.education.institution}</span>
                    <span>GPA: {data.education.gpa}</span>
                </div>
            </section>
        </div>
    );
};

// ─── Template B: Modern ATS ───────────────────────────────────────────────
export const TemplateModern = ({ data }) => {
    return (
        <div className="bg-white p-10 text-black shadow-sm" style={{ minHeight: '11in', width: '8.5in', margin: '0 auto', color: '#000', fontFamily: 'Inter, sans-serif' }}>
            <div className="border-l-4 border-blue-700 pl-4 mb-6">
                <h1 className="text-3xl font-black uppercase tracking-tighter">{data.name}</h1>
                <p className="text-sm font-bold text-blue-700 uppercase tracking-widest">{data.role}</p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-medium text-gray-600 mb-8 border-b pb-4">
                <span>📧 {data.email}</span>
                <span>📱 {data.phone}</span>
                <span>🔗 {data.linkedin}</span>
                <span>📍 {data.location}</span>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <section>
                    <h2 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-3">Profile</h2>
                    <p className="text-sm leading-relaxed">{data.summary}</p>
                </section>

                <section>
                    <h2 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-3">Expertise</h2>
                    <div className="flex flex-wrap gap-2">
                        {data.skills.map(s => <span key={s} className="bg-gray-100 px-2 py-1 text-xs font-bold rounded">{s}</span>)}
                    </div>
                </section>

                <section>
                    <h2 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-3">Experience</h2>
                    {data.experience.map((exp, i) => (
                        <div key={i} className="mb-4">
                            <div className="flex justify-between items-baseline">
                                <h3 className="font-bold text-sm tracking-tight">{exp.role}</h3>
                                <span className="text-[10px] font-bold text-gray-400 uppercase">{exp.duration}</span>
                            </div>
                            <p className="text-xs font-bold text-gray-500 mb-2">{exp.company} • {exp.location}</p>
                            <ul className="list-none space-y-1.5 pl-0">
                                {exp.bullets.map((b, j) => (
                                    <li key={j} className="text-sm flex gap-2">
                                        <span className="text-blue-700 font-bold">•</span>
                                        <span>{b}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </section>

                <section>
                    <h2 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-3">Academic Projects</h2>
                    {data.projects.map((proj, i) => (
                        <div key={i} className="mb-4">
                            <h3 className="font-bold text-sm">{proj.title}</h3>
                            <ul className="list-none space-y-1.5 pl-0 mt-1">
                                {proj.bullets.map((b, j) => (
                                    <li key={j} className="text-sm flex gap-2">
                                        <span className="text-blue-700 font-bold">•</span>
                                        <span>{b}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </section>
            </div>
        </div>
    );
};

// ─── Template C: Internship-Focused ──────────────────────────────────────
export const TemplateInternship = ({ data }) => {
    return (
        <div className="bg-white p-10 text-black shadow-sm" style={{ minHeight: '11in', width: '8.5in', margin: '0 auto', color: '#000' }}>
            <h1 className="text-2xl font-bold border-b-2 border-black pb-2 mb-1">{data.name}</h1>
            <div className="text-xs flex gap-3 mb-6">
                <span>{data.email}</span>|<span>{data.phone}</span>|<span>{data.linkedin}</span>|<span>{data.location}</span>
            </div>

            <section className="mb-6">
                <h2 className="text-sm font-bold uppercase mb-2 bg-gray-100 p-1">Education</h2>
                <div className="flex justify-between font-bold text-sm">
                    <span>{data.education.institution}</span>
                    <span>{data.education.year}</span>
                </div>
                <div className="flex justify-between italic text-xs">
                    <span>{data.education.degree}</span>
                    <span>CGPA: {data.education.gpa}</span>
                </div>
            </section>

            <section className="mb-6">
                <h2 className="text-sm font-bold uppercase mb-2 bg-gray-100 p-1">Technical Skills</h2>
                <p className="text-sm leading-relaxed">{data.skills.join(', ')}</p>
            </section>

            <section className="mb-6">
                <h2 className="text-sm font-bold uppercase mb-2 bg-gray-100 p-1">Selected Projects</h2>
                {data.projects.map((proj, i) => (
                    <div key={i} className="mb-4">
                        <div className="font-bold text-sm">{proj.title}</div>
                        <ul className="list-disc pl-5 text-sm space-y-1 mt-1">
                            {proj.bullets.map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                    </div>
                ))}
            </section>

            <section className="mb-6">
                <h2 className="text-sm font-bold uppercase mb-2 bg-gray-100 p-1">Relevant Experience</h2>
                {data.experience.map((exp, i) => (
                    <div key={i} className="mb-4">
                        <div className="flex justify-between font-bold text-sm">
                            <span>{exp.company}</span>
                            <span>{exp.duration}</span>
                        </div>
                        <div className="italic text-xs mb-1">{exp.role}</div>
                        <ul className="list-disc pl-5 text-sm space-y-1">
                            {exp.bullets.map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                    </div>
                ))}
            </section>
        </div>
    );
};

// ─── Template D: JD-Optimized ─────────────────────────────────────────────
export const TemplateJDOptimized = ({ data, jdContent = '' }) => {
    // Logic to determine section order based on JD keywords
    const getSectionOrder = () => {
        const jd = jdContent.toLowerCase();
        const order = ['summary', 'skills', 'experience', 'projects', 'education'];

        if (jd.includes('research') || jd.includes('academic') || jd.includes('graduat')) {
            return ['summary', 'education', 'projects', 'skills', 'experience'];
        }
        if (jd.includes('project') || jd.includes('portfolio')) {
            return ['summary', 'projects', 'skills', 'experience', 'education'];
        }
        return order;
    };

    const sections = {
        summary: (
            <section key="summary" className="mb-5">
                <h2 className={cls.sectionTitle}>Professional Summary</h2>
                <p className="text-sm leading-relaxed">{data.summary}</p>
            </section>
        ),
        skills: (
            <section key="skills" className="mb-5">
                <h2 className={cls.sectionTitle}>Key Competencies</h2>
                <p className="text-sm">{data.skills.join(' • ')}</p>
            </section>
        ),
        experience: (
            <section key="experience" className="mb-5">
                <h2 className={cls.sectionTitle}>Professional Experience</h2>
                {data.experience.map((exp, i) => (
                    <div key={i} className="mb-3">
                        <div className={cls.entryTitle}>
                            <span>{exp.role} — {exp.company}</span>
                            <span>{exp.duration}</span>
                        </div>
                        <ul className={cls.bullets}>
                            {exp.bullets.map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                    </div>
                ))}
            </section>
        ),
        projects: (
            <section key="projects" className="mb-5">
                <h2 className={cls.sectionTitle}>Technical Projects</h2>
                {data.projects.map((proj, i) => (
                    <div key={i} className="mb-3">
                        <div className="font-bold text-sm">{proj.title}</div>
                        <ul className={cls.bullets}>
                            {proj.bullets.map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                    </div>
                ))}
            </section>
        ),
        education: (
            <section key="education" className="mb-5">
                <h2 className={cls.sectionTitle}>Education</h2>
                <div className="flex justify-between font-bold text-sm">
                    <span>{data.education.degree}</span>
                    <span>{data.education.year}</span>
                </div>
                <div className="text-xs">{data.education.institution}</div>
            </section>
        )
    };

    return (
        <div className="bg-white p-10 text-black shadow-sm" style={{ minHeight: '11in', width: '8.5in', margin: '0 auto', color: '#000' }}>
            <h1 className="text-3xl font-bold text-blue-900 border-b-2 border-blue-900 pb-2 mb-3">{data.name}</h1>
            <div className="text-xs flex flex-wrap gap-x-4 gap-y-1 mb-6 font-bold text-blue-900">
                <span>{data.email}</span> <span>{data.phone}</span> <span>{data.linkedin}</span> <span>{data.location}</span>
            </div>
            {getSectionOrder().map(secId => sections[secId])}
        </div>
    );
};
// ─── Template E: Executive ────────────────────────────────────────────────
export const TemplateExecutive = ({ data }) => {
    return (
        <div className="bg-white p-12 text-black shadow-sm" style={{ minHeight: '11in', width: '8.5in', margin: '0 auto', color: '#111', fontFamily: '"Georgia", serif' }}>
            <div className="text-center border-b-2 border-slate-900 pb-6 mb-8">
                <h1 className="text-4xl font-light tracking-tight mb-2">{data.name}</h1>
                <div className="text-xs uppercase tracking-widest text-slate-500 font-bold space-x-3">
                    <span>{data.location}</span> • <span>{data.email}</span> • <span>{data.phone}</span>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-10">
                <div className="col-span-12">
                    <section className="mb-8">
                        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-3 border-b border-slate-100 pb-1">Professional Profile</h2>
                        <p className="text-sm leading-relaxed italic text-slate-700">{data.summary}</p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-3 border-b border-slate-100 pb-1">Core Expertise</h2>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                            {data.skills.map(s => <span key={s} className="border-b-2 border-slate-100">{s}</span>)}
                        </div>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-3 border-b border-slate-100 pb-1">Professional Experience</h2>
                        {data.experience.map((exp, i) => (
                            <div key={i} className="mb-6">
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="font-bold text-base">{exp.role}</h3>
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">{exp.duration}</span>
                                </div>
                                <div className="text-xs font-black text-slate-600 uppercase tracking-wide mb-2">{exp.company} — {exp.location}</div>
                                <ul className="list-none space-y-1.5 pl-0">
                                    {exp.bullets.map((b, j) => (
                                        <li key={j} className="text-sm flex gap-3 text-slate-700">
                                            <span className="text-slate-300">—</span>
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-3 border-b border-slate-100 pb-1">Education</h2>
                        <div className="flex justify-between items-baseline">
                            <h3 className="font-bold text-sm">{data.education.institution}</h3>
                            <span className="text-xs font-bold text-slate-400">{data.education.year}</span>
                        </div>
                        <div className="text-xs text-slate-600">{data.education.degree} • GPA: {data.education.gpa}</div>
                    </section>
                </div>
            </div>
        </div>
    );
};

// ─── Template F: Creative ──────────────────────────────────────────────────
export const TemplateCreative = ({ data }) => {
    return (
        <div className="bg-white text-black shadow-sm flex" style={{ minHeight: '11in', width: '8.5in', margin: '0 auto', color: '#333' }}>
            {/* Sidebar */}
            <div className="w-1/3 bg-slate-900 text-white p-10 flex flex-col">
                <div className="mb-10 text-center">
                    <div className="w-24 h-24 bg-slate-800 rounded-full mx-auto mb-4 border-2 border-slate-700 flex items-center justify-center text-3xl">
                        {data.name.charAt(0)}
                    </div>
                    <h1 className="text-xl font-black uppercase leading-tight">{data.name}</h1>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{data.role}</p>
                </div>

                <div className="space-y-8 flex-1">
                    <section>
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Contact</h2>
                        <div className="text-[11px] space-y-2 opacity-80">
                            <div className="flex items-center gap-2"><span>📧</span> <span className="truncate">{data.email}</span></div>
                            <div className="flex items-center gap-2"><span>📱</span> <span>{data.phone}</span></div>
                            <div className="flex items-center gap-2"><span>📍</span> <span>{data.location}</span></div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Skills</h2>
                        <div className="flex flex-wrap gap-2">
                            {data.skills.map(s => <span key={s} className="bg-slate-800 px-2 py-1 rounded text-[10px] font-bold">{s}</span>)}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Education</h2>
                        <div className="space-y-3">
                            <div>
                                <div className="text-[11px] font-bold">{data.education.institution}</div>
                                <div className="text-[10px] opacity-70">{data.education.degree}</div>
                                <div className="text-[9px] font-black mt-1 text-slate-400 uppercase">{data.education.year}</div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-10 space-y-10">
                <section>
                    <h2 className="text-lg font-black uppercase tracking-tight mb-4 border-b-4 border-slate-900 inline-block">About Me</h2>
                    <p className="text-sm leading-relaxed text-slate-600">{data.summary}</p>
                </section>

                <section>
                    <h2 className="text-lg font-black uppercase tracking-tight mb-6 border-b-4 border-slate-900 inline-block">Experience</h2>
                    <div className="space-y-8">
                        {data.experience.map((exp, i) => (
                            <div key={i} className="relative pl-6 border-l-2 border-slate-100">
                                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-slate-900 border-4 border-white" />
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="font-black text-sm uppercase">{exp.role}</h3>
                                    <span className="text-[10px] font-black text-slate-400">{exp.duration}</span>
                                </div>
                                <div className="text-xs font-bold text-slate-400 mb-3">{exp.company}</div>
                                <ul className="space-y-2">
                                    {exp.bullets.map((b, j) => (
                                        <li key={j} className="text-[13px] text-slate-600 leading-snug">• {b}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="text-lg font-black uppercase tracking-tight mb-6 border-b-4 border-slate-900 inline-block">Projects</h2>
                    <div className="grid grid-cols-2 gap-4">
                        {data.projects.map((proj, i) => (
                            <div key={i} className="p-4 bg-slate-50 rounded-2xl">
                                <h3 className="font-black text-xs uppercase mb-2 truncate">{proj.title}</h3>
                                <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-3">{proj.bullets[0]}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

// ─── Template G: Minimalist ────────────────────────────────────────────────
export const TemplateMinimalist = ({ data }) => {
    return (
        <div className="bg-white p-14 text-black shadow-sm" style={{ minHeight: '11in', width: '8.5in', margin: '0 auto', color: '#000', fontFamily: '"Inter", sans-serif' }}>
            <header className="mb-12">
                <h1 className="text-5xl font-black tracking-tight mb-2">{data.name}</h1>
                <div className="flex gap-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                    <span>{data.email}</span>
                    <span>{data.phone}</span>
                    <span>{data.location}</span>
                </div>
            </header>

            <div className="space-y-12">
                <section className="flex gap-10">
                    <div className="w-32 flex-shrink-0 text-[10px] font-black uppercase tracking-[0.2em] text-gray-300 pt-1">About</div>
                    <div className="flex-1 text-base leading-relaxed font-medium text-gray-800">{data.summary}</div>
                </section>

                <section className="flex gap-10">
                    <div className="w-32 flex-shrink-0 text-[10px] font-black uppercase tracking-[0.2em] text-gray-300 pt-1">Stack</div>
                    <div className="flex-1 flex flex-wrap gap-x-6 gap-y-2 text-sm font-black uppercase underline decoration-2 decoration-gray-100 underline-offset-4">
                        {data.skills.map(s => <span key={s}>{s}</span>)}
                    </div>
                </section>

                <section className="flex gap-10">
                    <div className="w-32 flex-shrink-0 text-[10px] font-black uppercase tracking-[0.2em] text-gray-300 pt-1">Experience</div>
                    <div className="flex-1 space-y-10">
                        {data.experience.map((exp, i) => (
                            <div key={i} className="space-y-4">
                                <div className="flex justify-between items-baseline">
                                    <h3 className="text-xl font-black tracking-tight">{exp.role}</h3>
                                    <span className="text-xs font-bold text-gray-400">{exp.duration}</span>
                                </div>
                                <div className="text-xs font-black uppercase tracking-widest text-gray-400">{exp.company}</div>
                                <div className="space-y-3">
                                    {exp.bullets.map((b, j) => (
                                        <p key={j} className="text-sm leading-relaxed text-gray-600">— {b}</p>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="flex gap-10">
                    <div className="w-32 flex-shrink-0 text-[10px] font-black uppercase tracking-[0.2em] text-gray-300 pt-1">Education</div>
                    <div className="flex-1">
                        <div className="flex justify-between items-baseline mb-1">
                            <h3 className="text-sm font-black uppercase">{data.education.institution}</h3>
                            <span className="text-[10px] font-bold text-gray-400">{data.education.year}</span>
                        </div>
                        <div className="text-xs font-medium text-gray-500">{data.education.degree}</div>
                    </div>
                </section>
            </div>
        </div>
    );
};
