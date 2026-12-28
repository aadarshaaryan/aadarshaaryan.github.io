// Central configuration for Aadarsh Aaryan's portfolio.
// Update siteUrl, contact info, WhatsApp number, resume path, and service pricing here.

// Production domain defaults to GitHub Pages root; override via VITE_SITE_URL if using a custom domain.
export const SITE_URL =
  import.meta.env.VITE_SITE_URL || 'https://aadarshaaryan.github.io'

export const SITE_OWNER = {
  name: 'Aadarsh Aaryan',
  displayName: 'AADARSH AARYAN.',
  role: 'Developer · Entrepreneur · Independent Tech Builder',
  location: 'Bihar, India',
  tagline:
    "I'm Aadarsh Aaryan, a developer, entrepreneur, and independent tech builder in Bihar, India creating client software, backend systems, Android apps, and independent products.",
  seoTitle: 'Aadarsh Aaryan | Developer, Entrepreneur & Independent Tech Builder',
  seoDescription:
    "Aadarsh Aaryan is a developer, entrepreneur, and independent tech builder in Bihar, India creating web applications, backend systems, Android apps, and independent products like CerePanel.",
}

export const CONTACT_CONFIG = {
  whatsappNumber: '919473494484', // Digits only, country code included
  phoneDisplay: '+91 9473494484',
  phoneHref: 'tel:+919473494484',
  email: 'aadarshdevstudio@gmail.com',
  resumeUrl: '/aadarsh-aaryan-resume.pdf',
  resumeFilename: 'aadarsh-aaryan-resume.pdf',
  socials: [
    {
      id: 'instagram',
      name: 'Instagram',
      handle: '@aadarshdevstudio',
      href: 'https://www.instagram.com/aadarshdevstudio/',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      handle: 'aadarshdevstudio',
      href: 'https://www.facebook.com/aadarshdevstudio/',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      handle: 'aadarsh-aaryan-329308415',
      href: 'https://www.linkedin.com/in/aadarsh-aaryan-329308415',
    },
    {
      id: 'github',
      name: 'GitHub',
      handle: 'aadarshaaryan',
      href: 'https://github.com/aadarshaaryan',
    },
    {
      id: 'x',
      name: 'X',
      handle: '@aadarshaaryan',
      href: 'https://x.com/aadarshaaryan',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      handle: '@CodeWithAadarshAaryan',
      href: 'https://www.youtube.com/@CodeWithAadarshAaryan',
    },
    {
      id: 'fiverr',
      name: 'Fiverr',
      handle: 'aadarshaaryan',
      href: 'https://www.fiverr.com/aadarshaaryan',
    },
    {
      id: 'telegram',
      name: 'Telegram',
      handle: '@Aadarsh_Aaryan',
      href: 'https://t.me/Aadarsh_Aaryan',
    },
  ],
}

export const EDUCATION = {
  degree: 'Diploma in Computer Science & Engineering',
  institution: 'Government Polytechnic Motihari',
  location: 'Bihar, India',
  expectedCompletion: '2028',
  sgpa: [
    { term: 'Semester 1', score: '8.43' },
    { term: 'Semester 2', score: '8.63' },
  ],
}

export const EXPERIENCE = [
  {
    role: 'Machine Learning & Technical Documentation Intern',
    organization: 'EduPyramids, SINE, IIT Bombay (Spoken Tutorial Project)',
    period: 'June 2026',
    highlights: [
      'Learned Python for machine learning fundamentals, data preprocessing, and model-building workflows.',
      'Authored structured technical documentation using LaTeX.',
    ],
  },
]

export const CERTIFICATIONS = [
  {
    title: 'LaTeX and Python for Machine Learning',
    issuer: 'EduPyramids / SINE, IIT Bombay (Spoken Tutorial Project)',
  },
  {
    title: 'Python (Basic)',
    issuer: 'HackerRank',
  },
  {
    title: 'Python Essentials',
    issuer: 'Cisco Networking Academy',
  },
  {
    title: 'IT Essentials',
    issuer: 'Cisco Networking Academy',
  },
  {
    title: 'Kaushal Yuva Program',
    issuer: 'Bihar Skill Development Mission',
  },
]

// Clearly separates established skills, tools actively/comfortably used,
// and beginner-level technologies currently being learned.
export const SKILL_GROUPS = [
  {
    number: '01',
    tier: 'ESTABLISHED',
    title: 'LANGUAGES & WEB FOUNDATIONS',
    items: 'Python · JavaScript · C · Kotlin · HTML5 · CSS3 · Vite · Web Components · Responsive Design · LaTeX',
  },
  {
    number: '02',
    tier: 'ESTABLISHED',
    title: 'BACKEND, APIS & DATABASES',
    items:
      'Flask · Node.js · Express.js · REST APIs · Authentication & Session Management · Email OTP Workflows · PostgreSQL · SQLite · SQL · SQLAlchemy',
  },
  {
    number: '03',
    tier: 'ESTABLISHED',
    title: 'TOOLS, VERSION CONTROL & PLATFORMS',
    items: 'Android Studio · Git · GitHub · Cloudinary · Render · Vercel · Netlify · Previously used: NumPy, Jinja2',
  },
  {
    number: '04',
    tier: 'COMFORTABLE USING',
    title: 'ACTIVE MOBILE & PRODUCT WORKFLOWS',
    items: 'Jetpack Compose (Actively using in Android projects) · Familiar with AI APIs & automated workflows',
  },
  {
    number: '05',
    tier: 'LEARNING (BEGINNER)',
    title: 'CURRENT LEARNING & EXPERIMENTATION',
    items: 'React · Tailwind CSS · Three.js · React Three Fiber · GSAP · Blender · Figma',
  },
  {
    number: '06',
    tier: 'LEARNING',
    title: 'ADDITIONAL STUDY INTERESTS',
    items: 'Java · Assembly Language · System Design & Software Architecture',
  },
]

export const PROJECTS = [
  {
    number: '01',
    name: 'Roinax Global',
    kind: 'client',
    category: 'CLIENT PROJECT · FULL-STACK PLATFORM',
    status: 'IN DEVELOPMENT',
    description:
      'A client full-stack networking and opportunity platform currently under development to connect individuals, manage professional profiles, and facilitate opportunities with authentication, email OTP verification, profile management, and certificate management.',
    technologies: 'Flask · SQLAlchemy · PostgreSQL · Cloudinary · Email OTP',
    year: '2026',
    liveUrl: 'https://roinax.onrender.com',
    repoUrl: '',
  },
  {
    number: '02',
    name: 'Unique Click By Sonam Singh',
    kind: 'client',
    category: 'CLIENT PROJECT · STUDIO WEBSITE',
    status: 'IN DEVELOPMENT',
    description:
      'A luxury wedding photography and 4K cinematography studio website for a Patna-based client with a Motihari branch, spanning Home, About, Services, Portfolio, Journal, and Contact pages with a video-reel homepage, filterable galleries, media lightbox, service collections, FAQs, testimonials, and WhatsApp booking handoff (some images and individual blog-post page pending).',
    technologies: 'HTML5 · CSS3 · Vanilla JavaScript · Google Fonts · Font Awesome · GitHub Pages',
    year: '2026',
    liveUrl: '',
    repoUrl: '',
  },
  {
    number: '03',
    name: 'Afflux',
    category: 'FULL-STACK PLATFORM · NETWORKING',
    status: 'DEPLOYED',
    description:
      'A full-stack networking and opportunity platform built with Flask, SQLAlchemy, PostgreSQL, and Cloudinary, featuring user authentication, email OTP verification, profile management, and certificate management.',
    technologies: 'Flask · SQLAlchemy · PostgreSQL · Cloudinary · Email OTP',
    year: '2026',
    liveUrl: 'https://afflux.onrender.com',
    repoUrl: '',
  },
  {
    number: '04',
    name: 'CerePanel',
    kind: 'venture',
    category: 'INDEPENDENT PRODUCT · MONITORING',
    status: 'IN DEVELOPMENT',
    description:
      'An independent website monitoring and control product I am building to help website owners monitor uptime, SSL, DNS, performance, and SEO, with AI-powered capabilities planned.',
    technologies: 'React · Node.js · PostgreSQL (In Development)',
    year: '2026',
    liveUrl: '',
    repoUrl: '',
  },
  {
    number: '05',
    name: 'The Brands Maker India',
    kind: 'client',
    category: 'CLIENT PROJECT · WEBSITE',
    status: 'LIVE CLIENT WEBSITE',
    description:
      'A client website development project designed and built to establish a clean, responsive online presence for The Brands Maker India.',
    technologies: 'HTML5 · CSS3 · JavaScript',
    year: '2026',
    liveUrl: 'https://thebrandsmakerindia.com',
    repoUrl: '',
  },
  {
    number: '06',
    name: 'Dino Game',
    category: 'BROWSER GAME · INTERACTIVE',
    status: 'BUILT',
    description:
      'A browser-based interactive JavaScript game featuring responsive keyboard/tap controls, collision handling, and score progression.',
    technologies: 'JavaScript · HTML5 · CSS3',
    year: '2026',
    liveUrl: '',
    repoUrl: '',
  },
]

// Concise AEO Q&A items rendered cleanly in HTML and aligned with visible site content.
export const QUICK_ANSWERS = [
  {
    question: 'Who is Aadarsh Aaryan?',
    answer:
      'Aadarsh Aaryan is a Computer Science and Engineering diploma student at Government Polytechnic Motihari, Bihar, India (expected completion 2028) — a developer, entrepreneur, and independent tech builder creating client software and his own digital products.',
  },
  {
    question: 'What services does Aadarsh Aaryan currently offer?',
    answer:
      'He currently offers Website Development, Full-Stack Web Application Development, Backend & API Development, Android Application Development, 2D Logo & Graphic Design, and 3D Logo & Motion Design.',
  },
  {
    question: 'What projects has Aadarsh Aaryan worked on?',
    answer:
      'His work includes CerePanel (an independent website monitoring product in development), Afflux (deployed full-stack networking platform), client projects Roinax Global, Unique Click By Sonam Singh, and The Brands Maker India, and Dino Game.',
  },
  {
    question: 'How can someone contact Aadarsh Aaryan?',
    answer:
      'You can reach him via WhatsApp (+91 9473494484), email (aadarshdevstudio@gmail.com), or the project inquiry form in the Contact section.',
  },
]

// Subtle pricing conditions displayed on service cards.
export const PRICING_DISCLAIMERS = [
  'All prices are starting estimates. Final quotations depend on project scope, complexity, features, and requirements.',
  'More complex websites, applications, backend integrations, authentication, databases, APIs, animations, and additional features require separate quotations.',
]

// Central editable Services & Pricing catalog.
// NOTE: Advanced 3D website development is intentionally NOT offered as a client service.
export const SERVICES = [
  {
    id: 'website-development',
    number: '01',
    category: 'Web',
    name: 'Website Development',
    summary: 'Clean, responsive websites tailored to your brand, portfolio, or business goals.',
    indicativePrice: '₹900+',
    priceNote: 'Starting estimate',
    scopeNote:
      'Entry-level ₹900+ applies only to a genuinely basic static website with very limited scope.',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Vite', 'Responsive Design'],
    features: [
      'Landing pages & portfolio websites',
      'Business & multi-page websites',
      'Mobile-first responsive layouts',
      'Performance-minded front-end build',
    ],
  },
  {
    id: 'full-stack-web-apps',
    number: '02',
    category: 'Full-Stack',
    name: 'Full-Stack Web Application Development',
    summary: 'End-to-end web products combining intuitive interfaces with reliable backend systems.',
    indicativePrice: '₹4,999+',
    priceNote: 'Starting estimate',
    technologies: ['Flask', 'Node.js', 'Express.js', 'PostgreSQL', 'SQLAlchemy', 'React'],
    features: [
      'Frontend & backend integration',
      'Authentication & session workflows',
      'Database design & API wiring',
      'Dashboards & management systems',
    ],
  },
  {
    id: 'backend-api-development',
    number: '03',
    category: 'Backend',
    name: 'Backend & API Development',
    summary: 'Structured server-side logic, secure auth flows, and clean RESTful integrations.',
    indicativePrice: '₹1,999+',
    priceNote: 'Starting estimate',
    technologies: ['Python', 'Flask', 'Node.js', 'Express.js', 'REST APIs', 'PostgreSQL', 'SQLite'],
    features: [
      'REST API architecture & endpoints',
      'Database modeling & integration',
      'Authentication & email OTP flows',
      'Third-party service integrations',
    ],
  },
  {
    id: 'android-app-development',
    number: '04',
    category: 'Mobile',
    name: 'Android Application Development',
    summary: 'Native Android apps built with Kotlin and clean, modern mobile interfaces.',
    indicativePrice: '₹3,000+',
    priceNote: 'Starting estimate',
    scopeNote:
      'Entry-level ₹3,000+ applies only to a basic application, such as a simple static or informational app.',
    technologies: ['Kotlin', 'Jetpack Compose', 'Android Studio', 'REST APIs'],
    features: [
      'Native Android app development',
      'Kotlin & Android Studio builds',
      'Jetpack Compose UI workflows',
      'Backend / API integration where supported',
    ],
  },
  {
    id: '2d-logo-graphic-design',
    number: '05',
    category: 'Design',
    name: '2D Logo & Graphic Design',
    summary: 'Sharp, memorable visual marks and brand assets crafted for digital presence.',
    indicativePrice: '₹499+',
    priceNote: 'Starting estimate',
    technologies: ['2D Logo', 'Figma', 'Brand Identity', 'Visual Assets'],
    features: [
      'Custom 2D logo creation',
      'Brand identity concepts',
      'Clean digital visual assets',
      'Social media graphics where applicable',
    ],
  },
  {
    id: '3d-logo-motion-design',
    number: '06',
    category: 'Motion',
    name: '3D Logo & Motion Design',
    summary: 'Metallic, chrome-styled 3D logos and crisp motion visuals for standout branding.',
    indicativePrice: '₹1,000+',
    priceNote: 'Starting estimate',
    technologies: ['Blender', '3D Logo', 'Chrome', 'Motion Design', 'Brand Visuals'],
    features: [
      'Custom 3D logo design',
      'Metallic & chrome surface finishes',
      'Logo reveal & motion animation',
      'Product & brand visual renders',
    ],
  },
]
