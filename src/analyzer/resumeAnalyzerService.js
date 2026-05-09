/**
 * Resume Analyzer Service
 * Simulates POST /upload-resume and POST /analyze-resume API endpoints.
 * All processing is done client-side using pdfjs-dist (already installed) and mammoth.
 */

import * as pdfjsLib from 'pdfjs-dist'
import mammoth from 'mammoth'

// ── PDF.js worker (reuse project setup) ─────────────────────────────────────
if (typeof window !== 'undefined') {
    try {
        if (!pdfjsLib.GlobalWorkerOptions.workerPort && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
            const worker = new Worker(
                new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url),
                { type: 'module' }
            )
            pdfjsLib.GlobalWorkerOptions.workerPort = worker
        }
    } catch {
        pdfjsLib.GlobalWorkerOptions.workerSrc =
            `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`
    }
}

// ── Hard skills database ─────────────────────────────────────────────────────
const HARD_SKILLS = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin',
    'react', 'angular', 'vue', 'nextjs', 'svelte', 'nodejs', 'express', 'fastapi', 'django', 'flask', 'spring',
    'html', 'css', 'tailwind', 'sass', 'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'firebase', 'supabase',
    'git', 'github', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'terraform', 'linux', 'bash',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy',
    'rest api', 'graphql', 'websocket', 'microservices', 'ci/cd', 'jenkins', 'github actions',
    'figma', 'photoshop', 'illustrator', 'agile', 'scrum', 'jira', 'confluence',
]

// ── Common misspellings ──────────────────────────────────────────────────────
const MISSPELLINGS = {
    'recieve': 'receive', 'acheive': 'achieve', 'managment': 'management',
    'developement': 'development', 'implemenation': 'implementation', 'programmming': 'programming',
    'experiance': 'experience', 'knowlege': 'knowledge', 'teh': 'the', 'thier': 'their',
    'neccessary': 'necessary', 'seperate': 'separate', 'occured': 'occurred', 'recomend': 'recommend',
    'definately': 'definitely', 'arguement': 'argument', 'beleive': 'believe', 'accomodate': 'accommodate',
    'maintainance': 'maintenance', 'priviledge': 'privilege', 'successfull': 'successful',
}

// ─────────────────────────────────────────────────────────────────────────────
// Endpoint 1: POST /upload-resume
// ─────────────────────────────────────────────────────────────────────────────
export async function uploadResume(file) {
    if (!file) throw new Error('No file provided')

    const ext = file.name.split('.').pop().toLowerCase()
    let text = ''

    if (ext === 'pdf') {
        text = await parsePDF(file)
    } else if (ext === 'docx' || ext === 'doc') {
        text = await parseDOCX(file)
    } else if (ext === 'txt') {
        text = await file.text()
    } else {
        throw new Error('Unsupported file type. Please upload PDF, DOCX, or TXT.')
    }

    if (!text || text.trim().length < 30) {
        throw new Error('Could not extract text from the file. Try pasting manually.')
    }

    const wordCount = text.trim().split(/\s+/).length

    return {
        success: true,
        text: text.trim(),
        filename: file.name,
        wordCount,
    }
}

async function parsePDF(file) {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    let text = ''
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        text += content.items.map(item => item.str).join(' ') + '\n'
    }
    return text
}

async function parseDOCX(file) {
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    return result.value
}

// ─────────────────────────────────────────────────────────────────────────────
// Endpoint 2: POST /analyze-resume
// ─────────────────────────────────────────────────────────────────────────────
export async function analyzeResume({ text, jobDescription = '' }) {
    if (!text || text.trim().length < 30) throw new Error('Resume text is too short to analyze.')

    const lower = text.toLowerCase()
    const words = lower.split(/\s+/)
    const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean)
    const bullets = lines.filter(l => /^[-•*▪►✓]/.test(l) || /^\d+\./.test(l))

    // ── 1. Content checks ──────────────────────────────────────────────────────
    const spellingIssues = []
    words.forEach(w => {
        const clean = w.replace(/[^a-z]/g, '')
        if (MISSPELLINGS[clean]) spellingIssues.push({ found: clean, suggestion: MISSPELLINGS[clean] })
    })
    const uniqueSpelling = spellingIssues.filter((v, i, a) => a.findIndex(x => x.found === v.found) === i)

    const wordFreq = {}
    words.forEach(w => {
        const clean = w.replace(/[^a-z]/g, '')
        if (clean.length > 5) wordFreq[clean] = (wordFreq[clean] || 0) + 1
    })
    const repeatedWords = Object.entries(wordFreq).filter(([, c]) => c >= 4).map(([w, c]) => ({ word: w, count: c }))

    const achievementPatterns = /\d+(\s?%|\s?x|\+|\s?million|\s?thousand|\s?k\b|\s?lakh|\s?crore)/gi
    const achievementMatches = (text.match(achievementPatterns) || [])
    const measureableScore = Math.min(100, achievementMatches.length * 20)

    const contentScore = Math.round(
        (uniqueSpelling.length === 0 ? 33 : Math.max(0, 33 - uniqueSpelling.length * 5)) +
        (repeatedWords.length === 0 ? 33 : Math.max(0, 33 - repeatedWords.length * 4)) +
        measureableScore * 0.34
    )

    // ── 2. Format checks ───────────────────────────────────────────────────────
    const wordCount = words.length
    const lengthStatus = wordCount < 200 ? 'fail' : wordCount > 800 ? 'warn' : 'pass'
    const lengthNote = wordCount < 200 ? 'Resume is too short (< 200 words)' : wordCount > 800 ? 'Resume may be too long (> 800 words)' : 'Good length'

    const longBullets = bullets.filter(b => b.length > 180)

    const formatScore = Math.round(
        (lengthStatus === 'pass' ? 50 : lengthStatus === 'warn' ? 30 : 10) +
        (longBullets.length === 0 ? 50 : Math.max(0, 50 - longBullets.length * 12))
    )

    // ── 3. Section checks ──────────────────────────────────────────────────────
    const sectionRegex = {
        contact: /(email|phone|linkedin|github|portfolio|location|address|\@)/i,
        experience: /(experience|work history|employment|internship|intern|worked at|company)/i,
        education: /(education|degree|university|college|b\.tech|b\.e|b\.sc|m\.tech|mba|bachelor|master)/i,
        skills: /(skills|technologies|tech stack|tools|expertise|proficiencies)/i,
    }

    const sections = {}
    for (const [key, regex] of Object.entries(sectionRegex)) {
        sections[key] = regex.test(text) ? 'present' : 'missing'
    }
    const sectionsPresentCount = Object.values(sections).filter(v => v === 'present').length
    const sectionScore = Math.round((sectionsPresentCount / 4) * 100)

    // ── 4. Skills analysis ─────────────────────────────────────────────────────
    const detectedSkills = HARD_SKILLS.filter(skill => lower.includes(skill))
    const jdLower = jobDescription.toLowerCase()
    const jdSkills = HARD_SKILLS.filter(skill => jdLower.includes(skill))
    const missingSkills = jdSkills.filter(skill => !detectedSkills.includes(skill))

    const skillsScore = Math.min(100, Math.round(
        (detectedSkills.length >= 8 ? 60 : detectedSkills.length * 7.5) +
        (jdSkills.length === 0 ? 40 : Math.max(0, 40 - missingSkills.length * 8))
    ))

    // ── 5. Keyword analysis ────────────────────────────────────────────────────
    let matchedKeywords = []
    let missingKeywords = []
    let keywordScore = 75 // default when no JD

    if (jobDescription.trim().length > 10) {
        const jdWords = [...new Set(jdLower.split(/\s+/).map(w => w.replace(/[^a-z]/g, '')).filter(w => w.length > 4))]
        matchedKeywords = jdWords.filter(w => lower.includes(w))
        missingKeywords = jdWords.filter(w => !lower.includes(w) && w.length > 5).slice(0, 10)
        const matchRate = jdWords.length > 0 ? (matchedKeywords.length / jdWords.length) : 0
        keywordScore = Math.round(matchRate * 100)
    }

    // ── Final score (weighted) ─────────────────────────────────────────────────
    const score = Math.round(
        contentScore * 0.25 +
        formatScore * 0.15 +
        sectionScore * 0.20 +
        skillsScore * 0.20 +
        keywordScore * 0.20
    )

    const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B+' : score >= 60 ? 'B' : score >= 50 ? 'C' : 'D'
    const verdict = score >= 80 ? 'Strong Resume — Ready to apply' : score >= 65 ? 'Good — needs minor improvements' : score >= 50 ? 'Fair — significant improvements needed' : 'Weak — major issues found'

    // ── Issues & suggestions ───────────────────────────────────────────────────
    const issues = []
    const suggestions = []

    if (uniqueSpelling.length > 0) {
        issues.push(`${uniqueSpelling.length} potential spelling error(s) detected`)
        suggestions.push(`Fix spelling: "${uniqueSpelling[0].found}" → "${uniqueSpelling[0].suggestion}"`)
    }
    if (repeatedWords.length > 0) {
        issues.push(`Repetitive words detected: ${repeatedWords.slice(0, 3).map(r => r.word).join(', ')}`)
        suggestions.push('Vary your vocabulary — use synonyms to avoid repetition')
    }
    if (achievementMatches.length < 2) {
        issues.push('Missing measurable achievements (numbers, percentages, impact)')
        suggestions.push('Add quantified achievements: e.g., "Reduced load time by 40%"')
    }
    if (lengthStatus === 'fail') {
        issues.push('Resume is too short — add more detail to projects and experience')
        suggestions.push('Expand each role with 3-5 bullet points showing your impact')
    }
    if (longBullets.length > 0) {
        issues.push(`${longBullets.length} bullet point(s) are too long (> 180 chars)`)
        suggestions.push('Break long bullet points into two focused, concise points')
    }
    for (const [sec, status] of Object.entries(sections)) {
        if (status === 'missing') {
            issues.push(`"${sec}" section not detected`)
            suggestions.push(`Add a clear "${sec.charAt(0).toUpperCase() + sec.slice(1)}" section with a standard heading`)
        }
    }
    if (detectedSkills.length < 5) {
        issues.push('Weak skills section — too few hard skills detected')
        suggestions.push('Add a dedicated Skills section listing your technical tools and languages')
    }
    if (missingSkills.length > 0) {
        issues.push(`Missing ${missingSkills.length} job-required skill(s): ${missingSkills.slice(0, 3).join(', ')}`)
        suggestions.push(`Add these skills if you have them: ${missingSkills.slice(0, 3).join(', ')}`)
    }
    if (keywordScore < 50 && jobDescription.trim().length > 10) {
        issues.push('Low keyword match with job description')
        suggestions.push('Mirror the language from the job description in your resume')
    }

    // ── Structured JSON report ─────────────────────────────────────────────────
    return {
        score,
        grade,
        verdict,
        content_checks: {
            spelling: {
                status: uniqueSpelling.length === 0 ? 'pass' : uniqueSpelling.length < 3 ? 'warn' : 'fail',
                issues: uniqueSpelling,
                score: uniqueSpelling.length === 0 ? 100 : Math.max(0, 100 - uniqueSpelling.length * 15),
            },
            repetition: {
                status: repeatedWords.length === 0 ? 'pass' : repeatedWords.length < 4 ? 'warn' : 'fail',
                repeated_words: repeatedWords,
                score: repeatedWords.length === 0 ? 100 : Math.max(0, 100 - repeatedWords.length * 10),
            },
            measurable_achievements: {
                status: achievementMatches.length >= 3 ? 'pass' : achievementMatches.length >= 1 ? 'warn' : 'fail',
                found: achievementMatches.length,
                examples: achievementMatches.slice(0, 5),
                score: measureableScore,
            },
        },
        format_checks: {
            resume_length: {
                status: lengthStatus,
                word_count: wordCount,
                note: lengthNote,
                score: lengthStatus === 'pass' ? 100 : lengthStatus === 'warn' ? 60 : 20,
            },
            long_bullet_points: {
                status: longBullets.length === 0 ? 'pass' : longBullets.length < 3 ? 'warn' : 'fail',
                count: longBullets.length,
                examples: longBullets.slice(0, 2),
                score: longBullets.length === 0 ? 100 : Math.max(0, 100 - longBullets.length * 20),
            },
        },
        section_checks: {
            contact: sections.contact,
            experience: sections.experience,
            education: sections.education,
            skills: sections.skills,
            section_score: sectionScore,
        },
        skills_analysis: {
            detected_hard_skills: detectedSkills,
            missing_skills: missingSkills,
            skills_score: skillsScore,
        },
        keyword_analysis: {
            matched_keywords: matchedKeywords.slice(0, 20),
            missing_keywords: missingKeywords,
            match_rate: jobDescription.trim().length > 10 ? Math.round((matchedKeywords.length / Math.max(1, matchedKeywords.length + missingKeywords.length)) * 100) : null,
            keyword_score: keywordScore,
            note: jobDescription.trim().length < 10 ? 'No job description provided — paste one for keyword analysis' : null,
        },
        issues,
        suggestions,
    }
}
