export const CONTENT = {
  owner: {
    name: 'Mohini Sadaphal',
    initials: 'MS',
    title: 'B.Tech CSE (AI/ML) · Python, C++ & ML Developer',
    tagline: 'Crafting intelligent ML pipelines, data-driven tools, and resilient software from Kopargaon, Maharashtra.',
    email: 'mohinisadaphal23@gmail.com',
    phone: '9067341979',
    location: 'Kopargaon, Maharashtra',
    resumeLabel: 'Resume',
  },
  sections: [
    { id: 'home', label: 'Home', sealChar: '山' },
    { id: 'about', label: 'About', sealChar: '竹' },
    { id: 'projects', label: 'Projects', sealChar: '阁' },
    { id: 'skills', label: 'Skills', sealChar: '剑' },
    { id: 'contact', label: 'Contact', sealChar: '茶' },
  ],
  topNav: [
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects', badge: '4 quests' },
    { id: 'contact', label: 'Contact' },
  ],
  hero: {
    eyebrow: 'Scene I · Cliff Above the Clouds',
    ctaLabel: 'Begin the journey',
    scrollHint: 'SCROLL',
  },
  about: {
    eyebrow: 'Scene II · Bamboo Grove',
    heading: 'Walking the Jianghu of AI & Code',
    classCard: {
      title: 'Class & Training',
      role: 'B.Tech CSE (AI/ML) · Sanjivani University',
      body: 'Currently pursuing B.Tech in Computer Science & Engineering (AI/ML) at Sanjivani University, Kopargaon (CGPA: 7.52 / 10). Certified in IBM Watson, Agentic AI, ML Foundations, IBM SPSS, IBM Python, and DevOps & Agile.',
    },
    mainCard: {
      title: 'About Me',
      body: 'B.Tech CSE (AI/ML) student with hands-on experience in Python and C++. Eager to apply programming, data analysis, software testing, and documentation skills to real-world projects while mentoring peers as Vice President of the Research Club and Core Member of the AI/ML Club.',
      stats: [
        { label: 'Projects Built', value: 4, suffix: '', decimals: 0 },
        { label: 'IBM & AI Certs', value: 6, suffix: '', decimals: 0 },
        { label: 'University CGPA', value: 7.52, suffix: '', decimals: 2 },
      ],
    },
    questCard: {
      title: 'Current Quest',
      status: 'Open for Software & AI/ML Roles',
      body: 'Applying deep learning, NLP, and agentic AI concepts to practical problems—from medical X-ray classification to offline-first tools—while leading cross-department research seminars and workshops.',
    },
  },
  projects: {
    eyebrow: 'Scene III · Cloud Pavilion',
    heading: 'Forged Scrolls & Projects',
    subtitle: 'Applied AI/ML pipelines, offline-first NLP assistants, and collaborative STEM builds.',
  },
  skills: {
    eyebrow: 'Scene IV · Weapon Rack',
    heading: 'Mastered Techniques',
    subtitle: 'Technical disciplines honed through coursework, certifications, and hands-on projects.',
  },
  contact: {
    eyebrow: 'Scene V · Mountain Teahouse',
    heading: 'Share a Cup of Tea',
    message:
      'Based in Kopargaon, Maharashtra and open to internships, software engineering, data analysis, and AI/ML opportunities. Reach out by email, phone (+91 9067341979), or GitHub.',
    emailCta: 'Email Mohini',
    formNote: 'Or send a scroll directly via mail.',
    formspreeEndpoint: import.meta.env.VITE_FORMSPREE_ENDPOINT || '',
    socials: [
      { id: 'github', label: 'GitHub', href: 'https://github.com/MohiniSadaphal' },
      { id: 'email', label: 'Email', href: 'mailto:mohinisadaphal23@gmail.com' },
      { id: 'phone', label: 'Phone', href: 'tel:+919067341979' },
    ],
  },
  footer: {
    note: 'Kopargaon, Maharashtra · B.Tech CSE (AI/ML)',
  },
};
