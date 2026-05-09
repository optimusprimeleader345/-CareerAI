/**
 * Cover Letter Engine — client-side template generator
 * Simulates POST /generate-cover-letter
 */

const TEMPLATES = {
    professional: (name, role, company, skills, extra) => `Dear Hiring Manager,

I am writing to express my strong interest in the ${role} position at ${company}. As a motivated and detail-oriented professional, I am confident that my technical background and commitment to excellence make me an ideal candidate for this role.

${skills ? `My core competencies include ${skills}, which I have applied in real-world projects to deliver measurable outcomes. ` : ''}I am particularly drawn to ${company} because of its reputation for innovation and excellence in the industry. I am eager to contribute to your team's continued success and grow alongside talented professionals.

${extra ? `${extra}\n\n` : ''}I would welcome the opportunity to discuss how my background aligns with your team's goals. Thank you for your time and consideration. I look forward to hearing from you.

Warm regards,
${name}`,

    confident: (name, role, company, skills, extra) => `Dear ${company} Team,

I'll get straight to the point — I am exactly who you are looking for as your next ${role}.

${skills ? `I bring hands-on experience in ${skills}. ` : ''}I don't just meet requirements — I exceed them. Whether it's shipping features under tight deadlines, solving ambiguous technical problems, or collaborating across cross-functional teams, I consistently deliver results.

${extra ? `${extra}\n\n` : ''}I am excited about the opportunity at ${company} and I am ready to make an immediate impact. Let's connect — I look forward to proving my value in an interview.

Best,
${name}`,

    friendly: (name, role, company, skills, extra) => `Hi there!

I came across the ${role} opening at ${company} and I was immediately excited — it feels like a perfect fit for where I am in my career right now!

${skills ? `I have been working with ${skills} and genuinely enjoy building things that matter. ` : ''}What excites me most about ${company} is the culture and the work you're doing. I love solving problems and learning from people smarter than me, and I believe your team offers exactly that kind of environment.

${extra ? `${extra}\n\n` : ''}I'd love to chat more about how I can contribute to your team! Thanks so much for taking the time to read this.

Cheers,
${name}`,

    executive: (name, role, company, skills, extra) => `Dear Hiring Committee at ${company},

It is with great enthusiasm that I submit my application for the ${role} position. With a strong track record of success and a dedication to high-level strategic thinking, I am confident that my background will prove invaluable to ${company}.

${skills ? `My expertise in ${skills} has consistently allowed me to drive results and optimize organizational performance. ` : ''}I admire ${company}'s commitment to excellence and its leadership position within the industry. I am prepared to leverage my skills to maintain and expand upon your current successes.

${extra ? `${extra}\n\n` : ''}I look forward to discussing my qualifications in greater detail. Thank you for your time and professional consideration.

Sincerely,
${name}`,

    short: (name, role, company, skills, extra) => `Dear Hiring Manager,

Please accept this letter as my enthusiastic application for the ${role} position at ${company}. ${skills ? `With a strong background in ${skills}, ` : ''}I am confident I can make an immediate impact on your team.

${extra ? `${extra}\n\n` : ''}I've long admired ${company}'s work and would love the chance to discuss how I can help you reach your goals. Thank you for your consideration.

Best,
${name}`,

    creative: (name, role, company, skills, extra) => `Dear ${company} Team,

They say every great journey begins with a single step. For me, that step is applying for the ${role} role at ${company}. I don't just want a job; I want to be part of the story you're writing.

${skills ? `My toolkit, packed with experience in ${skills}, isn't just a list of keywords. It's my way of turning complex challenges into elegant solutions. ` : ''}I'm drawn to ${company} because you don't just follow trends—you set them. I'm ready to bring my unique perspective and passion for innovation to your table.

${extra ? `${extra}\n\n` : ''}Let's build something remarkable together. I look forward to hearing from you.

Onward,
${name}`,
}

const ROLE_OPENING_HOOKS = {
    'Software Engineer': 'I have spent the past few years honing my software engineering skills through academic projects, open-source contributions, and internships.',
    'Data Analyst': 'With a strong foundation in data analysis, statistical modeling, and data visualization, I am prepared to help your team turn raw data into actionable insights.',
    'Frontend Developer': 'I have a passion for building beautiful, responsive user interfaces that combine aesthetic design with engineering precision.',
    'Backend Developer': 'I specialize in designing robust, scalable backend systems that power seamless user experiences.',
    'Full Stack Developer': 'My experience spans both frontend and backend development, giving me the ability to deliver end-to-end product features efficiently.',
    'Product Manager': 'I have a deep interest in building products that truly solve user problems, backed by data-driven decision making and cross-functional collaboration.',
    'UI/UX Designer': 'My design process is rooted in user empathy and iterative thinking, ensuring every interface I create is both intuitive and delightful.',
    'Data Scientist': 'I am passionate about uncovering patterns in complex datasets and translating those insights into strategic business decisions.',
    'DevOps Engineer': 'I thrive in the intersection of development and operations, building CI/CD pipelines and infrastructure that empower engineering teams to move fast and reliably.',
}

export function generateCoverLetter({ name, role, company, tone, skills, extra }) {
    if (!name || !role || !company) throw new Error('Name, role, and company are required.')

    const hook = ROLE_OPENING_HOOKS[role] || `I bring a strong passion for ${role} and a commitment to continuous learning.`
    const skillsStr = skills ? skills : ''
    const extraStr = extra ? hook + '\n\n' + extra : hook

    const tpl = TEMPLATES[tone] || TEMPLATES.professional
    return tpl(name, role, company, skillsStr, extraStr)
}
