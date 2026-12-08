/**
 * ════════════════════════════════════════════════════════════════════════
 *  PORTFOLIO CONTENT — the only file you need to edit.
 * ════════════════════════════════════════════════════════════════════════
 *
 *  Every word, link, image path and SEO value on the site is read from
 *  this file. Components never hardcode portfolio content.
 *
 *  Editing guide
 *  ─────────────
 *  • Headings are arrays: one entry per line. Wrap words in *asterisks*
 *    to give them the accent treatment, e.g. "beyond the *ordinary.*"
 *  • Empty strings ("") hide optional links everywhere, so the site never
 *    ships a dead link. Stats with `value: null` are hidden as well.
 *  • Image paths point into /public. Replace the placeholder artwork in
 *    /public/images with your own files (jpg, png, webp, avif or svg).
 *  • Adding a project = appending one object to `projects`. Its case-study
 *    page (/projects/<slug>), sitemap entry and metadata are generated.
 *  • Section ids (#home, #about, #skills, #projects, #experience, #process,
 *    #contact) are fixed in the components; keep `navigation` hrefs on them.
 *
 *  Everything below is SAMPLE CONTENT. Replace it before publishing —
 *  names, companies, projects and education are placeholders, not claims.
 */

/* ───────────────────────── Shared values ───────────────────────── */

const person = {
  name: "Numaan ALi",
  /** Two or three letters used for the monogram. */
  initials: "NA",
  role: "Full Stack Developer",
  location: "Faisalabad, Pakistan",
  /** IANA time zone used for the live clock in the footer, e.g. "Europe/Berlin". Use "" to hide it. */
  timeZone: "UTC",
  email: "alinumaan35@gmail.com",
};

const availability = {
  isAvailable: true,
  label: "Available for projects",
  unavailableLabel: "Currently booked",
};

/**
 * @typedef {Object} SkillCategory
 * @property {string} id           Referenced by `skills[].category`.
 * @property {string} label
 * @property {string} description
 */

/** @type {SkillCategory[]} */
const skillCategories = [
  { id: "frontend", label: "Frontend", description: "Interfaces that feel effortless to use." },
  { id: "backend", label: "Backend", description: "APIs and services built to hold up." },
  { id: "database", label: "Database", description: "Data modelled to grow with the product." },
  { id: "tools", label: "Tools", description: "The workflow behind the work." },
  { id: "creative", label: "3D & Animation", description: "Motion, depth and real-time graphics." },
];

/**
 * @typedef {Object} Skill
 * @property {string} name
 * @property {string} category     One of the `skillCategories` ids.
 * @property {string} symbol       Short element-style symbol shown in the technology universe.
 * @property {string} description
 */

/** @type {Skill[]} */
const skills = [
  { name: "HTML", category: "frontend", symbol: "Ht", description: "Semantic, accessible document structure." },
  { name: "CSS", category: "frontend", symbol: "Cs", description: "Layout systems, motion and responsive design." },
  { name: "JavaScript", category: "frontend", symbol: "Js", description: "Modern ES2023+ for interfaces and services." },
  { name: "React", category: "frontend", symbol: "Re", description: "Component architecture and interactive UI." },
  { name: "Next.js", category: "frontend", symbol: "Nx", description: "Full-stack React with server rendering and routing." },
  { name: "Tailwind CSS", category: "frontend", symbol: "Tw", description: "Utility-first styling on top of design tokens." },
  { name: "Node.js", category: "backend", symbol: "No", description: "Server runtime for APIs, tooling and services." },
  { name: "Express.js", category: "backend", symbol: "Ex", description: "Lean, composable HTTP APIs and middleware." },
  { name: "REST APIs", category: "backend", symbol: "Ap", description: "Resource design, versioning and integrations." },
  { name: "Authentication", category: "backend", symbol: "Au", description: "Sessions, OAuth and secure access control." },
  { name: "MongoDB", category: "database", symbol: "Mg", description: "Flexible document data for evolving products." },
  { name: "PostgreSQL", category: "database", symbol: "Pg", description: "Relational modelling, indexing and query tuning." },
  { name: "Mongoose", category: "database", symbol: "Mo", description: "Schemas, validation and models for MongoDB." },
  { name: "Git", category: "tools", symbol: "Gt", description: "Branching strategies and a readable history." },
  { name: "GitHub", category: "tools", symbol: "Gh", description: "Reviews, Actions and open collaboration." },
  { name: "Vercel", category: "tools", symbol: "Vc", description: "Preview deployments and global delivery." },
  { name: "Figma", category: "tools", symbol: "Fg", description: "Design handoff, prototyping and UI systems." },
  { name: "Three.js", category: "creative", symbol: "Th", description: "Real-time 3D graphics and custom shaders." },
  { name: "React Three Fiber", category: "creative", symbol: "R3", description: "Declarative 3D scenes inside React." },
  { name: "GSAP", category: "creative", symbol: "Gs", description: "Timeline-driven motion and scroll storytelling." },
];

/**
 * @typedef {Object} Project
 * @property {string}   slug          URL segment: /projects/<slug>. Must be unique.
 * @property {string}   title
 * @property {string}   category
 * @property {string}   year
 * @property {string}   role
 * @property {string}   description   Short summary used on cards and in metadata.
 * @property {string[]} overview      Paragraphs for the case-study page.
 * @property {string}   image         Cover image path inside /public.
 * @property {string}   imageAlt
 * @property {{src: string, alt: string, caption?: string}[]} screenshots
 * @property {string[]} technologies
 * @property {string[]} features
 * @property {{challenge: string, solution: string}[]} challenges
 * @property {string}   liveUrl       "" hides the link.
 * @property {string}   githubUrl     "" hides the link.
 */

/** @type {Project[]} — SAMPLE PROJECTS: replace them with your own work. */
const projects = [
  {
    slug: "commerce-platform",
    title: "Commerce Platform",
    category: "E-commerce",
    year: "2025",
    role: "Full stack development",
    description:
      "A headless storefront with instant search, a composable checkout and an operations dashboard that keeps stock in sync across channels.",
    overview: [
      "The brief: a storefront that feels instant on any device, and one calm place for the operations team to manage products, orders and inventory.",
      "The front end is a statically generated Next.js site with on-demand revalidation. It talks to a Node.js API and a PostgreSQL catalogue modelled around real merchandising workflows.",
    ],
    image: "/images/projects/commerce-platform/cover.svg",
    imageAlt: "Commerce Platform storefront with a product grid and search bar",
    screenshots: [
      {
        src: "/images/projects/commerce-platform/screen-1.svg",
        alt: "Product detail view with gallery and purchase panel",
        caption: "Product detail with a composable purchase panel",
      },
      {
        src: "/images/projects/commerce-platform/screen-2.svg",
        alt: "Operations dashboard with stock levels per channel",
        caption: "Operations dashboard with per-channel stock",
      },
    ],
    technologies: ["Next.js", "Node.js", "PostgreSQL", "Tailwind CSS"],
    features: [
      "Instant, typo-tolerant product search",
      "Composable checkout with saved carts",
      "Role-based operations dashboard",
      "Inventory sync across sales channels",
    ],
    challenges: [
      {
        challenge: "Catalogue pages had to stay fast as the product count grew.",
        solution:
          "Static generation with on-demand revalidation, responsive images and route-level code splitting kept every page light.",
      },
      {
        challenge: "Stock levels drifted between channels during traffic peaks.",
        solution:
          "An event-driven sync job with idempotent updates, plus a reconciliation report the operations team can act on.",
      },
    ],
    liveUrl: "",
    githubUrl: "",
  },
  {
    slug: "analytics-dashboard",
    title: "Analytics Dashboard",
    category: "SaaS · Data visualisation",
    year: "2025",
    role: "Frontend architecture & API",
    description:
      "A real-time analytics workspace that turns raw event streams into dashboards teams can explore, filter and share.",
    overview: [
      "Teams needed answers from their product data without waiting on an analyst. The workspace lets anyone compose dashboards from saved queries and share them with a link.",
      "A React front end renders thousands of data points smoothly, while an Express.js API aggregates events stored in MongoDB into fast, cacheable summaries.",
    ],
    image: "/images/projects/analytics-dashboard/cover.svg",
    imageAlt: "Analytics Dashboard with KPI tiles, a line chart and a bar chart",
    screenshots: [
      {
        src: "/images/projects/analytics-dashboard/screen-1.svg",
        alt: "Funnel report comparing conversion between steps",
        caption: "Funnel reports with step-by-step conversion",
      },
      {
        src: "/images/projects/analytics-dashboard/screen-2.svg",
        alt: "Dashboard builder with draggable widgets",
        caption: "A dashboard builder with reusable widgets",
      },
    ],
    technologies: ["React", "Express.js", "MongoDB", "Mongoose"],
    features: [
      "Live dashboards with shareable links",
      "Saved queries and reusable widgets",
      "Funnel and retention reports",
      "Granular workspace permissions",
    ],
    challenges: [
      {
        challenge: "Charts became sluggish with large, frequently updating datasets.",
        solution:
          "Pre-aggregated summaries on the API, windowed rendering and memoised chart layers kept interactions responsive.",
      },
      {
        challenge: "Different teams needed different levels of access to the same data.",
        solution:
          "A role and workspace permission model enforced in API middleware, mirrored in the interface.",
      },
    ],
    liveUrl: "",
    githubUrl: "",
  },
  {
    slug: "studio-website",
    title: "Studio Website",
    category: "Creative development",
    year: "2024",
    role: "Creative development",
    description:
      "An immersive marketing site where real-time 3D, scroll-driven storytelling and editorial typography carry the brand.",
    overview: [
      "A creative studio wanted a site that feels like their work: cinematic, tactile and fast. The experience is built around a single WebGL scene that evolves as visitors scroll.",
      "Three.js and React Three Fiber render the scene, GSAP choreographs the story, and every piece of copy stays crawlable, accessible HTML.",
    ],
    image: "/images/projects/studio-website/cover.svg",
    imageAlt: "Studio Website hero with a large 3D sphere and bold typography",
    screenshots: [
      {
        src: "/images/projects/studio-website/screen-1.svg",
        alt: "Case study page with large imagery and editorial layout",
        caption: "Editorial case-study layouts",
      },
      {
        src: "/images/projects/studio-website/screen-2.svg",
        alt: "Services section with interactive 3D cards",
        caption: "Interactive service cards with depth",
      },
    ],
    technologies: ["Next.js", "Three.js", "React Three Fiber", "GSAP"],
    features: [
      "One continuous WebGL scene across the page",
      "Scroll-choreographed storytelling",
      "Adaptive quality for low-power devices",
      "Accessible HTML for every piece of copy",
    ],
    challenges: [
      {
        challenge: "The 3D scene had to stay smooth on mid-range phones.",
        solution:
          "Quality tiers, capped pixel ratio, instanced geometry and visibility-aware rendering kept frame times stable.",
      },
      {
        challenge: "Scroll animation risked fighting the browser's native scrolling.",
        solution:
          "Smooth scrolling layered on native scroll, with scrubbed timelines instead of hijacked input.",
      },
    ],
    liveUrl: "",
    githubUrl: "",
  },
  {
    slug: "collaboration-suite",
    title: "Collaboration Suite",
    category: "Productivity",
    year: "2024",
    role: "Full stack development",
    description:
      "A collaborative workspace with role-based access, live presence and an API designed for third-party integrations.",
    overview: [
      "Distributed teams needed one place to plan work, discuss it and see who is working on what — without juggling five tools.",
      "Boards, threads and presence share one Next.js codebase. A Node.js API with PostgreSQL handles permissions and exposes a documented REST interface for integrations.",
    ],
    image: "/images/projects/collaboration-suite/cover.svg",
    imageAlt: "Collaboration Suite board with task columns and team avatars",
    screenshots: [
      {
        src: "/images/projects/collaboration-suite/screen-1.svg",
        alt: "Discussion thread next to a task detail panel",
        caption: "Threads that live next to the work",
      },
      {
        src: "/images/projects/collaboration-suite/screen-2.svg",
        alt: "Workspace settings with roles and permissions",
        caption: "Roles and permissions per workspace",
      },
    ],
    technologies: ["Next.js", "Node.js", "PostgreSQL", "Authentication"],
    features: [
      "Boards, timelines and threaded discussions",
      "Live presence and activity feed",
      "Single sign-on and role-based access",
      "Documented REST API with webhooks",
    ],
    challenges: [
      {
        challenge: "Permissions had to be consistent across the app and the public API.",
        solution:
          "One policy layer shared by route handlers and API endpoints, covered by integration tests.",
      },
      {
        challenge: "Presence updates created noisy, expensive re-renders.",
        solution:
          "Batched presence events and isolated subscriptions so only the affected components update.",
      },
    ],
    liveUrl: "",
    githubUrl: "",
  },
];

/* ───────────────────────── Portfolio ───────────────────────── */

export const portfolio = {
  site: {
    /** Production URL — used for canonical links, sitemap and Open Graph. NEXT_PUBLIC_SITE_URL overrides it. */
    url: "https://your-domain.com",
    name: person.name,
    brandName: person.name,
    initials: person.initials,
    role: person.role,
    location: person.location,
    timeZone: person.timeZone,
    language: "en",
    locale: "en_US",
    /** Brand assets inside /public. */
    logo: "/images/branding/logo.svg",
    favicon: "/images/branding/favicon.svg",
  },

  seo: {
    title: `${person.name} — ${person.role}`,
    /** Used for inner pages: "%s" is replaced with the page title. */
    titleTemplate: `%s — ${person.name}`,
    description:
      "Full stack developer crafting immersive digital products, scalable applications and remarkable web experiences with React, Next.js and Node.js.",
    keywords: [
      "Full Stack Developer",
      "Next.js Developer",
      "React Developer",
      "Node.js Developer",
      "Creative Developer",
      "Three.js",
      "Web Development",
    ],
    /** Optional custom social image inside /public (1200×630). Leave "" to use the generated one. */
    ogImage: "",
    /** Optional X/Twitter handle including "@". */
    twitterHandle: "",
  },

  /** Interface labels used across components. */
  ui: {
    skipToContent: "Skip to content",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuTitle: "Menu",
    primaryNavLabel: "Primary",
    backToTop: "Back to top",
    scrollHint: "Scroll to explore",
    opensInNewTab: "(opens in a new tab)",
    cursorView: "View",
    copyEmail: "Copy email address",
    copied: "Copied",
    sectionLabel: "Section",
    loading: "Loading",
  },

  intro: {
    lines: ["Initializing experience", "Entering my universe"],
    skip: "Skip intro",
    /** Labels for the real loading milestones shown during the intro. */
    steps: {
      interface: "Interface",
      fonts: "Typography",
      engine: "3D engine",
      scene: "Scene",
    },
    skipped: "skipped",
  },

  navigation: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Experience", href: "#experience" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ],

  navbar: {
    cta: { label: "Let's Talk", href: "#contact" },
  },

  availability,

  hero: {
    greeting: "Hello, I'm",
    name: person.name,
    heading: ["Building digital", "*experiences*", "beyond the ordinary."],
    description:
      "Full Stack Developer crafting immersive digital products, scalable applications, and remarkable web experiences.",
    primaryCTA: { label: "Explore My Work", href: "#projects" },
    /** The button is shown only when this file exists inside /public. */
    secondaryCTA: { label: "Download Resume", href: "/resume.pdf" },
    details: [
      { label: "Role", value: person.role },
      { label: "Based in", value: person.location },
    ],
    socialLabel: "Find me on",
    scrollLabel: "Scroll",
  },

  about: {
    eyebrow: "The person behind the code",
    heading: ["More than just", "lines of *code.*"],
    lead:
      "I'm a full stack developer who enjoys the whole journey — from the first sketch of an interface to the database query that powers it.",
    paragraphs: [
      "I build web applications with React and Next.js on the front end, Node.js and Express.js on the back end, and MongoDB or PostgreSQL data layers modelled to grow with the product.",
      "Good software should feel effortless. I care about clean architecture, accessible and responsive interfaces, fast load times and the small interaction details that make people trust a product.",
    ],
    expertiseHeading: "What I work on",
    expertise: [
      "Full Stack Development",
      "React & Next.js",
      "Node.js & Express.js",
      "REST API Development",
      "Database Architecture",
      "Modern UI Implementation",
      "Application Performance",
      "Scalable Web Experiences",
    ],
    /** Set to "" to show a monogram composition instead of a photo. */
    image: "/images/profile/numaan-ali.png",
    imageAlt: `Portrait of ${person.name}`,
    imageCaption: `${person.name} — ${person.location}`,
    statsHeading: "At a glance",
  },

  /**
   * Only stats with a real value are shown. Never invent numbers:
   * leave `value: null` until you have one to publish.
   */
  stats: [
    { label: "Years of experience", value: null, suffix: "+" },
    { label: "Completed projects", value: null, suffix: "+" },
    { label: "Technologies in my toolkit", value: skills.length, suffix: "" },
    { label: "Client collaborations", value: null, suffix: "+" },
  ],

  skillsSection: {
    eyebrow: "Skills & technologies",
    heading: ["The technology", "behind the *magic.*"],
    description: "A carefully selected toolkit for building powerful digital experiences.",
    hint: "Hover, focus or tap a technology to inspect it.",
    panelLabel: "Selected technology",
  },
  skillCategories,
  skills,

  projectsSection: {
    eyebrow: "Featured projects",
    heading: ["Selected work.", "*Built to impress.*"],
    description:
      "A few products and experiences, each a balance of engineering quality and visual craft.",
    viewProject: "View case study",
    liveLabel: "Live site",
    sourceLabel: "Source",
    stackLabel: "Stack",
  },
  projects,

  experienceSection: {
    eyebrow: "Experience & career",
    heading: ["The journey", "*so far.*"],
    description: "Roles, teams and products that shaped how I work.",
    responsibilitiesLabel: "Responsibilities",
    technologiesLabel: "Technologies",
    educationHeading: "Education",
  },
  /** SAMPLE ENTRIES — replace with your real roles. */
  experience: [
    {
      id: "role-1",
      company: "Company Name",
      position: "Full Stack Developer",
      duration: "2024 — Present",
      employmentType: "Full-time",
      location: "Remote",
      description:
        "Building and maintaining customer-facing web applications end to end, from interface architecture to the APIs and data models behind them.",
      responsibilities: [
        "Lead feature development across a Next.js front end and Node.js services.",
        "Design REST endpoints and database schemas with performance in mind.",
        "Review pull requests and keep the codebase consistent and well tested.",
      ],
      technologies: ["Next.js", "Node.js", "PostgreSQL", "Tailwind CSS"],
    },
    {
      id: "role-2",
      company: "Agency Name",
      position: "Frontend Developer",
      duration: "2022 — 2024",
      employmentType: "Full-time",
      location: "Hybrid",
      description:
        "Delivered marketing sites and web apps for a range of clients, translating design systems into fast, accessible interfaces.",
      responsibilities: [
        "Turned Figma designs into reusable, responsive React components.",
        "Built interactive and animated experiences with GSAP and Three.js.",
        "Improved Core Web Vitals and accessibility across client projects.",
      ],
      technologies: ["React", "GSAP", "Three.js", "Figma"],
    },
    {
      id: "role-3",
      company: "Freelance",
      position: "Web Developer",
      duration: "2021 — 2022",
      employmentType: "Contract",
      location: "Remote",
      description:
        "Partnered with small businesses to plan, design and ship websites and lightweight web applications.",
      responsibilities: [
        "Scoped projects with clients and translated goals into technical plans.",
        "Built and deployed full-stack sites with Express.js and MongoDB.",
      ],
      technologies: ["JavaScript", "Express.js", "MongoDB", "Vercel"],
    },
  ],
  /** SAMPLE ENTRIES — replace with your education or certifications. */
  education: [
    {
      id: "edu-1",
      institution: "University Name",
      degree: "Bachelor's Degree, Field of Study",
      duration: "2017 — 2021",
      description: "Foundations in algorithms, data structures, databases and software engineering.",
    },
    {
      id: "edu-2",
      institution: "Certification Provider",
      degree: "Professional Certificate Name",
      duration: "2022",
      description: "Focused coursework on modern web architecture and cloud deployment.",
    },
  ],

  processSection: {
    eyebrow: "Creative process",
    heading: ["From idea", "to *experience.*"],
    description: "A clear, collaborative workflow — so every project moves from first conversation to launch with confidence.",
    deliverableLabel: "Outcome",
  },
  process: [
    {
      number: "01",
      title: "Discover",
      description: "Understand project requirements, goals and user needs.",
      details: ["Stakeholder conversations", "User & market research", "Technical discovery"],
      deliverable: "A shared brief and roadmap",
    },
    {
      number: "02",
      title: "Design",
      description: "Create thoughtful structures, layouts and interfaces.",
      details: ["Information architecture", "Wireframes & prototypes", "Design-system foundations"],
      deliverable: "Validated, buildable designs",
    },
    {
      number: "03",
      title: "Develop",
      description: "Build scalable applications using modern technologies.",
      details: ["Component-driven front end", "APIs & data modelling", "Automated checks & CI"],
      deliverable: "A production-ready application",
    },
    {
      number: "04",
      title: "Refine",
      description: "Test, optimise, polish and deliver.",
      details: ["Performance & accessibility audits", "Cross-device QA", "Launch & iteration"],
      deliverable: "A polished, measurable launch",
    },
  ],

  contact: {
    eyebrow: "Let's build something amazing",
    heading: ["Have something", "*amazing* in mind?"],
    description: "Let's turn your next big idea into an extraordinary digital experience.",
    email: person.email,
    emailLabel: "Email",
    socialLabel: "Elsewhere",
    locationLabel: "Location",
    location: person.location,
    cta: { label: "Start a project", href: "#contact-form" },
    form: {
      heading: "Tell me about your project",
      fields: {
        name: { label: "Full Name", placeholder: "Jane Doe" },
        email: { label: "Email Address", placeholder: "jane@company.com" },
        projectType: {
          label: "Project Type",
          placeholder: "Select a project type",
          options: [
            "Website",
            "Web application",
            "E-commerce",
            "3D / interactive experience",
            "Consulting",
            "Something else",
          ],
        },
        message: {
          label: "Message",
          placeholder: "A few words about the goals, timeline and anything else worth knowing.",
        },
      },
      submit: "Send Message",
      sending: "Sending…",
      /** Subject line of the email you receive for each enquiry. */
      emailSubject: "New portfolio enquiry",
      characterCount: "characters",
      privacyNote: "Your details are only used to reply to your message.",
      success: {
        title: "Message sent.",
        body: "Thank you — your message has been delivered. I'll get back to you by email.",
        reset: "Send another message",
      },
      errors: {
        generic: "Something went wrong while sending. Please try again, or email me directly.",
        rateLimited: "Too many messages in a short time. Please wait a few minutes and try again.",
        notConfigured: "Online delivery isn't set up yet. Please email me directly instead.",
        network: "You appear to be offline. Check your connection and try again.",
      },
      validation: {
        nameRequired: "Please enter your name.",
        nameTooLong: "Please keep your name under 80 characters.",
        emailInvalid: "Please enter a valid email address.",
        projectTypeRequired: "Please choose a project type.",
        messageTooShort: "Please write at least 20 characters so I can understand your project.",
        messageTooLong: "Please keep your message under 4,000 characters.",
      },
    },
  },

  /** Leave a url empty ("") to hide that profile everywhere. */
  socialLinks: [
    { name: "GitHub", url: "" },
    { name: "LinkedIn", url: "" },
    { name: "X / Twitter", url: "" },
    { name: "Dribbble", url: "" },
  ],

  footer: {
    statement: ["Let's create", "something *extraordinary.*"],
    tagline: "Creating extraordinary digital experiences.",
    navigationHeading: "Navigate",
    projectsHeading: "Selected work",
    connectHeading: "Connect",
    localTimeLabel: "Local time",
    copyright: "All rights reserved.",
    credit: "Designed & built with Next.js, Three.js and GSAP.",
  },

  projectPage: {
    backLabel: "Back to projects",
    overviewLabel: "Overview",
    roleLabel: "Role",
    yearLabel: "Year",
    categoryLabel: "Category",
    stackLabel: "Technologies",
    featuresLabel: "Key features",
    screenshotsLabel: "Screens",
    challengesLabel: "Challenges & solutions",
    challengeLabel: "Challenge",
    solutionLabel: "Solution",
    liveLabel: "Visit live site",
    sourceLabel: "View source",
    nextLabel: "Next project",
  },

  notFound: {
    code: "404",
    title: "Lost in space.",
    description: "The page you were looking for drifted out of orbit.",
    cta: "Return home",
  },

  errorPage: {
    title: "Something went off course.",
    description: "An unexpected error interrupted this page. Try again, or head back home.",
    retry: "Try again",
    home: "Return home",
  },
};

export default portfolio;
