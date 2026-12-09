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
 *  Portfolio copy and project details are based on Numaan's CV. Public-site
 *  project captures are stored in /public/images/projects.
 */

/* ───────────────────────── Shared values ───────────────────────── */

const person = {
  name: "Numaan Ali",
  /** Two or three letters used for the monogram. */
  initials: "NA",
  role: "Full Stack Developer",
  location: "Lahore, Pakistan",
  phone: "+92 336 5370090",
  /** IANA time zone used for the live clock in the footer. Use "" to hide it. */
  timeZone: "Asia/Karachi",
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
  { id: "frontend", label: "Frontend", description: "Responsive interfaces and application state." },
  { id: "backend", label: "Backend & APIs", description: "Server-side features, APIs and authentication." },
  { id: "databases", label: "Databases", description: "Application data storage and management." },
  { id: "integrations", label: "Integrations", description: "AI services, payments and media workflows." },
  { id: "delivery", label: "Tools, deployment & SEO", description: "Development, deployment and search tools." },
  { id: "ecommerce", label: "E-commerce", description: "Online stores and e-commerce development." },
  { id: "design", label: "Design & media", description: "Interface design and digital media skills." },
  { id: "web-operations", label: "Web operations", description: "Website, domain and hosting management." },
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
  { name: "JavaScript", category: "frontend", symbol: "Js", description: "Building interactive web application features." },
  { name: "TypeScript", category: "frontend", symbol: "Ts", description: "Adding static types to JavaScript applications." },
  { name: "React.js", category: "frontend", symbol: "Re", description: "Building component-based user interfaces." },
  { name: "Next.js", category: "frontend", symbol: "Nx", description: "Developing React applications and web experiences." },
  { name: "Tailwind CSS", category: "frontend", symbol: "Tw", description: "Styling responsive web interfaces." },
  { name: "Redux", category: "frontend", symbol: "Rx", description: "Managing application state in React projects." },
  { name: "Context API", category: "frontend", symbol: "Cx", description: "Sharing state across React components." },
  { name: "Node.js", category: "backend", symbol: "No", description: "Running JavaScript on the server." },
  { name: "Express.js", category: "backend", symbol: "Ex", description: "Building server routes and web APIs." },
  { name: "REST APIs", category: "backend", symbol: "API", description: "Connecting application features through APIs." },
  { name: "JWT", category: "backend", symbol: "JW", description: "Token-based authentication workflows." },
  { name: "OAuth", category: "backend", symbol: "OA", description: "Authentication through third-party providers." },
  { name: "bcrypt", category: "backend", symbol: "Bc", description: "Password hashing for authentication systems." },
  { name: "Redis", category: "backend", symbol: "Rd", description: "In-memory data storage for application workflows." },
  { name: "BullMQ", category: "backend", symbol: "BQ", description: "Managing background jobs with Redis." },
  { name: "MongoDB", category: "databases", symbol: "Mg", description: "Document database for application data." },
  { name: "PostgreSQL", category: "databases", symbol: "Pg", description: "Relational database for structured data." },
  { name: "Supabase", category: "databases", symbol: "Sb", description: "Database and backend services for web apps." },
  { name: "Neon", category: "databases", symbol: "Ne", description: "Hosted PostgreSQL database platform." },
  { name: "OpenAI", category: "integrations", symbol: "AI", description: "Integrating OpenAI services into applications." },
  { name: "Alibaba Cloud AI", category: "integrations", symbol: "AC", description: "Working with Alibaba Cloud AI services." },
  { name: "Stripe", category: "integrations", symbol: "St", description: "Payment gateway integration." },
  { name: "Creem", category: "integrations", symbol: "Cr", description: "Payment and subscription integration." },
  { name: "Whop", category: "integrations", symbol: "Wh", description: "Integrating Whop payment workflows." },
  { name: "Cloudinary", category: "integrations", symbol: "Cl", description: "Managing and delivering media assets." },
  { name: "GitHub", category: "delivery", symbol: "Gh", description: "Hosting code and collaborating on projects." },
  { name: "Postman", category: "delivery", symbol: "Pm", description: "Testing and working with APIs." },
  { name: "Swagger", category: "delivery", symbol: "Sw", description: "Documenting REST APIs." },
  { name: "Vercel", category: "delivery", symbol: "Vc", description: "Deploying web applications." },
  { name: "Netlify", category: "delivery", symbol: "Nt", description: "Deploying websites and frontend applications." },
  { name: "Render", category: "delivery", symbol: "Rn", description: "Deploying web services and applications." },
  { name: "Railway", category: "delivery", symbol: "Rw", description: "Deploying applications and services." },
  { name: "Google Search Console", category: "delivery", symbol: "GSC", description: "Monitoring search visibility and indexing." },
  { name: "IndexNow", category: "delivery", symbol: "IN", description: "Notifying search engines about updated pages." },
  { name: "Bing Webmaster Tools", category: "delivery", symbol: "BW", description: "Reviewing site performance in Bing search." },
  { name: "WordPress", category: "ecommerce", symbol: "WP", description: "Building and maintaining WordPress websites." },
  { name: "Shopify", category: "ecommerce", symbol: "Sh", description: "Developing and customizing Shopify stores." },
  { name: "E-commerce", category: "ecommerce", symbol: "EC", description: "Building and customizing online stores." },
  { name: "Figma UI/UX", category: "design", symbol: "Fg", description: "Designing user interfaces and experiences." },
  { name: "Graphic Design", category: "design", symbol: "GD", description: "Creating visual assets and graphic content." },
  { name: "Video Editing", category: "design", symbol: "VE", description: "Editing video content." },
  { name: "AI Prompt Engineering", category: "design", symbol: "PE", description: "Writing prompts for AI-powered workflows." },
  { name: "Domain & Hosting", category: "web-operations", symbol: "DH", description: "Managing domains and web hosting." },
  { name: "Website Maintenance", category: "web-operations", symbol: "WM", description: "Maintaining websites and troubleshooting issues." },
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
 * @property {string}   video         Public MP4 path; leave empty to use the poster image.
 * @property {string}   image         Cover image path inside /public.
 * @property {string}   imageAlt
 * @property {{src: string, alt: string, caption?: string}[]} screenshots
 * @property {string[]} technologies   Project focus areas shown on the site.
 * @property {string[]} features
 * @property {{challenge: string, solution: string}[]} challenges
 * @property {string}   liveUrl       "" hides the link.
 * @property {string}   githubUrl     "" hides the link.
 */

/** @type {Project[]} — Selected projects and contributions from Numaan's CV. */
const projects = [
  {
    slug: "aifunstudio",
    title: "AiFunStudio",
    category: "AI content generation",
    year: "",
    role: "Development contribution",
    description: "An AI content generation platform for creating images and videos.",
    overview: [
      "AiFunStudio is an AI-powered platform for generating image and video content.",
      "My contribution included image and video generation features, subscription checkout, and workflows for allocating credits.",
    ],
    video: "https://res.cloudinary.com/ipwopbc3/video/upload/v1796800135/Recording_2026-12-09_120516.mp4",
    image: "/images/projects/aifunstudio/cover.jpg",
    imageAlt: "AiFunStudio homepage introducing its AI image and video generator.",
    screenshots: [
      {
        src: "/images/projects/aifunstudio/cover.jpg",
        alt: "AiFunStudio homepage and AI content generation tools.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/aifunstudio/screen-1.jpg",
        alt: "AiFunStudio page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI image generation", "AI video generation", "Subscription checkout", "Credit allocation"],
    features: ["AI image generation", "AI video generation", "Subscription checkout", "Credit allocation workflows"],
    challenges: [],
    liveUrl: "https://aifunstudio.com",
    githubUrl: "",
  },
  {
    slug: "rankonpilot",
    title: "RankOnPilot",
    category: "AI SEO & content automation",
    year: "",
    role: "Development contribution",
    description: "An AI-powered platform for SEO workflows and content automation.",
    overview: [
      "RankOnPilot helps automate SEO and content workflows.",
      "The platform includes keyword research, automated blog generation, scheduled publishing, and webhook integrations.",
    ],
    video: "https://res.cloudinary.com/ipwopbc3/video/upload/v1796800329/Recording_2026-12-09_120910.mp4",
    image: "/images/projects/rankonpilot/cover.jpg",
    imageAlt: "RankOnPilot homepage introducing its AI SEO blog writer.",
    screenshots: [
      {
        src: "/images/projects/rankonpilot/cover.jpg",
        alt: "RankOnPilot homepage and SEO content automation features.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/rankonpilot/screen-1.jpg",
        alt: "RankOnPilot page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["Keyword research", "AI blog generation", "Scheduled publishing", "Webhooks"],
    features: ["Keyword research", "Automated blog generation", "Scheduled publishing", "Webhook integrations"],
    challenges: [],
    liveUrl: "https://rankonpilot.com",
    githubUrl: "",
  },
  {
    slug: "ai-soulmate-drawings",
    title: "AI Soulmate Drawings",
    category: "AI image generation & chat",
    year: "",
    role: "Development contribution",
    description: "An AI-powered platform for personalized soulmate images and interactive chat.",
    overview: [
      "AI Soulmate Drawings creates personalized soulmate images and offers an interactive AI chat experience.",
      "My contribution involved AI image generation, interactive chat, and personalized digital experiences.",
    ],
    video: "",
    image: "/images/projects/ai-soulmate-drawings/cover.jpg",
    imageAlt: "AI Soulmate Drawings homepage with an AI-generated portrait.",
    screenshots: [
      {
        src: "/images/projects/ai-soulmate-drawings/cover.jpg",
        alt: "AI Soulmate Drawings homepage and portrait generator introduction.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/ai-soulmate-drawings/screen-1.jpg",
        alt: "AI Soulmate Drawings page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI image generation", "Interactive AI chat", "Personalized experiences"],
    features: ["Personalized soulmate image generation", "Interactive AI chat", "Customized digital experiences"],
    challenges: [],
    liveUrl: "https://aisoulmatedrawings.com",
    githubUrl: "",
  },
  {
    slug: "foreign-air-travel",
    title: "Foreign Air Travel",
    category: "Travel booking & management",
    year: "",
    role: "Development contribution",
    description: "A travel platform for airline bookings, group travel, packages, and booking management.",
    overview: [
      "Foreign Air Travel provides online travel booking and management services.",
      "The platform supports airline ticket reservations, group bookings, travel packages, and booking management.",
    ],
    video: "",
    image: "/images/projects/foreign-air-travel/cover.jpg",
    imageAlt: "Foreign Air Travel homepage with an airline and travel hero.",
    screenshots: [
      {
        src: "/images/projects/foreign-air-travel/cover.jpg",
        alt: "Foreign Air Travel homepage and tour information.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/foreign-air-travel/screen-1.jpg",
        alt: "Foreign Air Travel page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["Airline reservations", "Group bookings", "Travel packages", "Booking management"],
    features: ["Airline ticket reservations", "Group bookings", "Travel packages", "Booking management"],
    challenges: [],
    liveUrl: "https://foreignairtravel.com",
    githubUrl: "",
  },
  {
    slug: "asoflo",
    title: "ASOFlo",
    category: "App Store Optimization",
    year: "",
    role: "Web development",
    description: "An app store optimization agency website focused on visibility, conversion, and organic installs.",
    overview: [
      "ASOFlo presents app store optimization services for iOS and Android apps.",
      "The site focuses on improving search visibility, store-page conversion, and organic installs for mobile products.",
    ],
    video: "",
    image: "/images/projects/asoflo/cover.jpg",
    imageAlt: "ASOFlo website promoting app store optimization services.",
    screenshots: [
      {
        src: "/images/projects/asoflo/cover.jpg",
        alt: "ASOFlo homepage and app store optimization services.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/asoflo/screen-1.jpg",
        alt: "ASOFlo page section describing its app store optimization process.",
        caption: "Page preview",
      },
    ],
    technologies: ["App Store Optimization", "App listing strategy", "Conversion optimization", "Organic growth"],
    features: ["App Store Optimization", "App listing strategy", "Conversion optimization", "Organic growth"],
    challenges: [],
    liveUrl: "https://www.asoflo.com/",
    githubUrl: "",
  },
  {
    slug: "ai-image-editor",
    title: "AI Image Editor",
    category: "AI photo editing",
    year: "",
    role: "Web development",
    description: "A browser-based photo editor for requesting image changes with text prompts.",
    overview: [
      "AI Image Editor lets visitors upload a photo and describe the changes they want in their own words.",
      "Its public pages showcase edits for backgrounds, objects, portraits, products, outfits, and social images.",
    ],
    video: "",
    image: "/images/projects/ai-image-editor/cover.jpg",
    imageAlt: "AI Image Editor website introducing prompt-based photo editing.",
    screenshots: [
      {
        src: "/images/projects/ai-image-editor/cover.jpg",
        alt: "AI Image Editor homepage and prompt-based editing introduction.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/ai-image-editor/screen-1.jpg",
        alt: "AI Image Editor page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI photo editing", "Text prompts", "Image processing", "Browser-based tools"],
    features: ["Prompt-based photo edits", "Background and object changes", "Portrait and product edits", "Social image creation"],
    challenges: [],
    liveUrl: "https://www.aimageditor.com/",
    githubUrl: "",
  },
  {
    slug: "ai-design-interiors",
    title: "AI Design Interiors",
    category: "AI interior design",
    year: "",
    role: "Web development",
    description: "An AI room planner for exploring interior redesigns and photorealistic makeovers.",
    overview: [
      "AI Design Interiors helps visitors explore room redesign concepts with AI.",
      "The website presents photo-based room planning and photorealistic interior makeover ideas.",
    ],
    video: "",
    image: "/images/projects/ai-design-interiors/cover.jpg",
    imageAlt: "AI Design Interiors website presenting AI room redesign tools.",
    screenshots: [
      {
        src: "/images/projects/ai-design-interiors/cover.jpg",
        alt: "AI Design Interiors homepage.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/ai-design-interiors/screen-1.jpg",
        alt: "AI Design Interiors page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI interior design", "Room planning", "Photo-based redesign", "Interior visualization"],
    features: ["AI room redesign", "Photo-based makeovers", "Interior style exploration", "Room planning"],
    challenges: [],
    liveUrl: "https://www.aidesigninteriors.com/",
    githubUrl: "",
  },
  {
    slug: "pixelift",
    title: "PixeLift",
    category: "AI photo enhancement",
    year: "",
    role: "Web development",
    description: "An AI photo enhancement website for sharpening, upscaling, and restoring images.",
    overview: [
      "PixeLift offers tools to improve image clarity and resolution.",
      "The public website highlights photo sharpening, upscaling, and restoration workflows.",
    ],
    video: "",
    image: "/images/projects/pixelift/cover.jpg",
    imageAlt: "PixeLift website introducing AI photo enhancement tools.",
    screenshots: [
      {
        src: "/images/projects/pixelift/cover.jpg",
        alt: "PixeLift homepage and photo enhancement tools.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/pixelift/screen-1.jpg",
        alt: "PixeLift page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI photo enhancement", "Image upscaling", "Photo restoration", "Image sharpening"],
    features: ["Sharpening", "Upscaling", "Photo restoration", "Image enhancement"],
    challenges: [],
    liveUrl: "https://www.aienhancephoto.com/",
    githubUrl: "",
  },
  {
    slug: "zylocode",
    title: "ZyloCode",
    category: "AI website builder",
    year: "",
    role: "Web development",
    description: "An AI website builder that turns prompts into editable React code.",
    overview: [
      "ZyloCode helps users generate website interfaces from written prompts.",
      "The service emphasizes editable React output and a workflow for building and refining web projects.",
    ],
    video: "",
    image: "/images/projects/zylocode/cover.jpg",
    imageAlt: "ZyloCode website promoting its AI website builder.",
    screenshots: [
      {
        src: "/images/projects/zylocode/cover.jpg",
        alt: "ZyloCode homepage introducing its AI website builder.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/zylocode/screen-1.jpg",
        alt: "ZyloCode page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI website generation", "React code", "Tailwind CSS", "Prompt-based development"],
    features: ["Prompt-based website generation", "Editable React code", "Interface refinement", "Web project building"],
    challenges: [],
    liveUrl: "https://www.zylocode.com/",
    githubUrl: "",
  },
  {
    slug: "antique-identifier",
    title: "Antique Identifier",
    category: "AI image identification",
    year: "",
    role: "Web development",
    description: "A photo-based tool for identifying antiques and learning about photographed items.",
    overview: [
      "Antique Identifier helps visitors explore information about antiques from a photo.",
      "The website presents an image-based identification workflow for objects such as furniture, decor, and collectibles.",
    ],
    video: "",
    image: "/images/projects/antique-identifier/cover.jpg",
    imageAlt: "Antique Identifier website introducing photo-based antique identification.",
    screenshots: [
      {
        src: "/images/projects/antique-identifier/cover.jpg",
        alt: "Antique Identifier homepage.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/antique-identifier/screen-1.jpg",
        alt: "Antique Identifier page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["Image identification", "AI-assisted analysis", "Antique research", "Photo uploads"],
    features: ["Photo-based identification", "Antique information", "Collectible discovery", "Image upload workflow"],
    challenges: [],
    liveUrl: "https://www.antiqueidentifiers.com/",
    githubUrl: "",
  },
  {
    slug: "norpak-international",
    title: "Norpak International",
    category: "Textile import & export",
    year: "",
    role: "Web development",
    description: "An international business website showcasing premium Pakistani textiles and import-export services.",
    overview: [
      "Norpak International presents its textile and import-export business to international customers.",
      "The website highlights Pakistani craftsmanship and a range of textile products.",
    ],
    video: "",
    image: "/images/projects/norpak-international/cover.jpg",
    imageAlt: "Norpak International website featuring Pakistani textile craftsmanship.",
    screenshots: [
      {
        src: "/images/projects/norpak-international/cover.jpg",
        alt: "Norpak International homepage.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/norpak-international/screen-1.jpg",
        alt: "Norpak International page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["Import & export", "Textile products", "International business", "Product showcase"],
    features: ["Textile product presentation", "Import-export information", "Pakistani craftsmanship", "Business enquiries"],
    challenges: [],
    liveUrl: "https://www.norpak.pk/",
    githubUrl: "",
  },
  {
    slug: "ai-design-gardens",
    title: "AI Design Gardens",
    category: "AI garden design",
    year: "",
    role: "Web development",
    description: "An AI garden design app for visualizing yard makeovers from a photo.",
    overview: [
      "AI Design Gardens helps visitors explore outdoor redesign concepts using photos of their yard.",
      "The website presents AI-assisted ideas for reimagining garden and outdoor spaces.",
    ],
    video: "",
    image: "/images/projects/ai-design-gardens/cover.jpg",
    imageAlt: "AI Design Gardens website introducing photo-based yard redesign.",
    screenshots: [
      {
        src: "/images/projects/ai-design-gardens/cover.jpg",
        alt: "AI Design Gardens homepage.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/ai-design-gardens/screen-1.jpg",
        alt: "AI Design Gardens page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI garden design", "Yard planning", "Photo-based redesign", "Outdoor visualization"],
    features: ["Photo-based yard redesign", "Garden concept generation", "Outdoor style exploration", "Landscape planning"],
    challenges: [],
    liveUrl: "https://www.aidesigngardens.com/",
    githubUrl: "",
  },
  {
    slug: "ai-generate-logos",
    title: "AI Generate Logos",
    category: "AI logo design",
    year: "",
    role: "Web development",
    description: "An AI logo generator for creating or redesigning brand marks.",
    overview: [
      "AI Generate Logos helps users create or refresh a logo using AI-assisted design tools.",
      "The website presents logo creation and redesign options for businesses and personal projects.",
    ],
    video: "",
    image: "/images/projects/ai-generate-logos/cover.jpg",
    imageAlt: "AI Generate Logos website promoting AI-assisted logo creation.",
    screenshots: [
      {
        src: "/images/projects/ai-generate-logos/cover.jpg",
        alt: "AI Generate Logos homepage.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/ai-generate-logos/screen-1.jpg",
        alt: "AI Generate Logos page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI logo generation", "Brand identity", "Logo redesign", "Digital design"],
    features: ["Logo creation", "Logo redesign", "Brand mark exploration", "Digital logo assets"],
    challenges: [],
    liveUrl: "https://www.aigeneratelogos.com/",
    githubUrl: "",
  },
  {
    slug: "home-improvement-website",
    title: "Home Improvement Website",
    category: "Home improvement",
    year: "",
    role: "Web development",
    description: "A home improvement website presenting renovation and remodeling services.",
    overview: [
      "This website introduces home improvement and renovation services to prospective customers.",
      "Its public pages provide information about remodeling work and ways to get in touch.",
    ],
    video: "",
    image: "/images/projects/home-improvement-website/cover.jpg",
    imageAlt: "Home improvement website introducing renovation services.",
    screenshots: [
      {
        src: "/images/projects/home-improvement-website/cover.jpg",
        alt: "Home improvement website homepage.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/home-improvement-website/screen-1.jpg",
        alt: "Home improvement website page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["Home improvement", "Renovation services", "Service information", "Customer enquiries"],
    features: ["Renovation service overview", "Remodeling information", "Project enquiries", "Service-focused pages"],
    challenges: [],
    liveUrl: "https://home-aprovmen-website.vercel.app/",
    githubUrl: "",
  },
  {
    slug: "brand-hub-admin",
    title: "Brand Hub Admin",
    category: "Admin interface",
    year: "",
    role: "Web development",
    description: "A branded sign-in interface for an online retail administration project.",
    overview: [
      "Brand Hub Admin provides a sign-in screen for the associated retail web project.",
      "The public interface focuses on account access and a simple administrative entry point.",
    ],
    video: "",
    image: "/images/projects/brand-hub-admin/cover.jpg",
    imageAlt: "Brand Hub Admin sign-in page.",
    screenshots: [
      {
        src: "/images/projects/brand-hub-admin/cover.jpg",
        alt: "Brand Hub Admin sign-in interface.",
        caption: "Sign-in page",
      },
      {
        src: "/images/projects/brand-hub-admin/screen-1.jpg",
        alt: "Brand Hub Admin page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["Admin interface", "Authentication UI", "Retail operations", "Responsive design"],
    features: ["Admin sign-in screen", "Credential entry", "Retail project access", "Account interface"],
    challenges: [],
    liveUrl: "https://brand-hub-admin.vercel.app/login",
    githubUrl: "",
  },
  {
    slug: "brand-hub-storefront",
    title: "Brand Hub Storefront",
    category: "Fashion e-commerce",
    year: "",
    role: "Web development",
    description: "A fashion storefront presenting clothing collections for men, women, and kids.",
    overview: [
      "Brand Hub Storefront presents a fashion collection for online shoppers.",
      "The homepage highlights clothing for men, women, and kids and guides visitors into the collection.",
    ],
    video: "",
    image: "/images/projects/brand-hub-storefront/cover.jpg",
    imageAlt: "Brand Hub Storefront fashion homepage.",
    screenshots: [
      {
        src: "/images/projects/brand-hub-storefront/cover.jpg",
        alt: "Brand Hub Storefront homepage introducing its fashion collection.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/brand-hub-storefront/screen-1.jpg",
        alt: "Brand Hub Storefront page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["E-commerce", "Fashion retail", "Product collections", "Online storefront"],
    features: ["Fashion collections", "Men's, women's, and kids' ranges", "Storefront navigation", "Shopping experience"],
    challenges: [],
    liveUrl: "https://brand-hub-web.vercel.app/",
    githubUrl: "",
  },
  {
    slug: "dog-translator",
    title: "Dog Translator",
    category: "AI mobile app",
    year: "",
    role: "Web development",
    description: "A companion app website for playful bark interpretations, dog training, games, and sounds.",
    overview: [
      "Dog Translator introduces an app that records a bark and gives a playful AI interpretation, not a scientific translation.",
      "The site also presents 15 training courses, dog games, and sounds for iPhone and iPad users.",
    ],
    video: "",
    image: "/images/projects/dog-translator/cover.jpg",
    imageAlt: "Dog Translator website featuring the app's playful bark interpretation concept.",
    screenshots: [
      {
        src: "/images/projects/dog-translator/cover.jpg",
        alt: "Dog Translator homepage introducing bark interpretation and training features.",
        caption: "Homepage",
      },
      {
        src: "/images/projects/dog-translator/screen-1.jpg",
        alt: "Dog Translator page preview.",
        caption: "Page preview",
      },
    ],
    technologies: ["AI mobile app", "Audio interpretation", "Dog training", "Mobile app marketing"],
    features: ["Playful bark interpretation", "15 training courses", "Dog games", "Sounds and songs"],
    challenges: [],
    liveUrl: "https://www.dogstranslator.com/",
    githubUrl: "",
  },
];

/* ───────────────────────── Portfolio ───────────────────────── */

export const portfolio = {
  site: {
    /** Production URL — used for canonical links, sitemap and Open Graph. NEXT_PUBLIC_SITE_URL overrides it. */
    url: "https://numaan-ali.vercel.app",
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
    favicon: "/images/branding/logo.svg",
  },

  seo: {
    title: `${person.name} — ${person.role}`,
    /** Used for inner pages: "%s" is replaced with the page title. */
    titleTemplate: `%s — ${person.name}`,
    description:
      "Numaan Ali is a full stack developer in Lahore, Pakistan, building web applications with React.js, Next.js and Node.js, including AI integrations, payment workflows and REST APIs.",
    keywords: [
      "Full Stack Developer",
      "MERN Stack Developer",
      "Next.js Developer",
      "React Developer",
      "Node.js Developer",
      "TypeScript Developer",
      "AI Integrations",
      "REST API Development",
      "E-commerce Development",
      "Shopify Developer",
      "Technical SEO",
      "Lahore Pakistan",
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
    lines: ["Numaan Ali", "Full Stack Developer"],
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
    heading: ["Full Stack Developer", "building useful", "*web applications.*"],
    description:
      "I build and maintain web applications with React.js, Next.js and Node.js, including REST APIs, authentication, AI integrations and payment workflows.",
    primaryCTA: { label: "View my work", href: "#projects" },
    /** The button is shown only when this file exists inside /public. */
    secondaryCTA: { label: "Download Resume", href: "/resume.pdf" },
    details: [
      { label: "Role", value: person.role },
      { label: "Based in", value: person.location },
      { label: "Phone", value: person.phone },
    ],
    socialLabel: "Find me on",
    scrollLabel: "Scroll",
  },

  about: {
    eyebrow: "About me",
    heading: ["Building practical", "web *applications.*"],
    lead:
      "I'm a full stack developer with experience building and maintaining web applications using React.js, Next.js and Node.js.",
    paragraphs: [
      "My work includes responsive user interfaces, REST APIs, authentication, database management, AI service integrations and payment workflows.",
      "I also work with TypeScript, PostgreSQL, MongoDB, Redis, Shopify, WordPress and technical SEO tools. I aim to make web products clear, reliable and easy to use.",
    ],
    expertiseHeading: "Areas of work",
    expertise: [
      "Full-stack web development",
      "React.js & Next.js",
      "Node.js & Express.js",
      "REST APIs & authentication",
      "AI service integrations",
      "Payment & subscription workflows",
      "Database management",
      "Responsive interface development",
      "Shopify & e-commerce",
      "WordPress development",
      "Technical SEO",
      "Website maintenance",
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
    { label: "Technologies in my toolkit", value: null, suffix: "" },
    { label: "Client collaborations", value: null, suffix: "+" },
  ],

  skillsSection: {
    eyebrow: "Skills & technologies",
    heading: ["Tools I use", "to build *web products.*"],
    description: "Languages, frameworks, services and tools from my day-to-day development work.",
    hint: "Select a skill to see a short description.",
    panelLabel: "Selected skill",
  },
  skillCategories,
  skills,

  projectsSection: {
    eyebrow: "Selected projects",
    heading: ["Products I've", "*worked on.*"],
    description: "A selection of platforms I've contributed to, with a summary of their key features.",
    viewProject: "Project details",
    liveLabel: "Visit website",
    sourceLabel: "Source code",
    stackLabel: "Project focus",
  },
  projects,

  experienceSection: {
    eyebrow: "Professional experience",
    heading: ["Work &", "*education.*"],
    description: "My development experience and computer science education.",
    responsibilitiesLabel: "Responsibilities",
    technologiesLabel: "Technologies",
    educationHeading: "Education",
  },
  experience: [
    {
      id: "devsrank",
      company: "DevsRank (Pvt. Ltd.)",
      position: "MERN Stack Developer",
      duration: "Sep 2025 — Present",
      employmentType: "",
      location: "Faisalabad, Pakistan",
      description: "Develop and maintain full-stack web applications using React.js, Next.js and Node.js.",
      responsibilities: [
        "Build REST API functionality and integrate third-party AI services and payment gateways.",
        "Implement user authentication workflows and manage application data.",
        "Develop responsive interfaces and maintain functionality across frontend and backend.",
      ],
      technologies: ["React.js", "Next.js", "Node.js", "REST APIs", "AI integrations", "Payment gateways"],
    },
    {
      id: "iderux",
      company: "Iderux",
      position: "Front-End Developer Intern",
      duration: "May 2025 — Aug 2025",
      employmentType: "Internship",
      location: "Lahore, Pakistan",
      description: "Built responsive web interfaces and improved website layouts using React.js, Next.js and Tailwind CSS.",
      responsibilities: [
        "Built responsive interfaces with React.js, Next.js and Tailwind CSS.",
        "Resolved user interface issues and refined page layouts to improve usability.",
      ],
      technologies: ["React.js", "Next.js", "Tailwind CSS"],
    },
  ],
  education: [
    {
      id: "lahore-leads-university",
      institution: "Lahore Leads University",
      degree: "BS Computer Science",
      duration: "Nov 2021 — May 2025",
      description: "Lahore, Pakistan",
    },
  ],

  processSection: {
    eyebrow: "How I work",
    heading: ["A clear path", "from idea to *launch.*"],
    description: "A practical workflow for understanding requirements, building features and preparing a web project for release.",
    deliverableLabel: "Output",
  },
  process: [
    {
      number: "01",
      title: "Understand",
      description: "Clarify the purpose, requirements and scope of the project.",
      details: ["Project goals", "Required features", "Technical requirements"],
      deliverable: "A clear project scope",
    },
    {
      number: "02",
      title: "Plan",
      description: "Break the requirements into a practical implementation plan.",
      details: ["User flows", "Page structure", "Feature priorities"],
      deliverable: "An implementation plan",
    },
    {
      number: "03",
      title: "Develop",
      description: "Build the frontend and backend features needed for the project.",
      details: ["Responsive interfaces", "APIs and integrations", "Database workflows"],
      deliverable: "Working application features",
    },
    {
      number: "04",
      title: "Test & deliver",
      description: "Check the application, address issues and prepare it for release.",
      details: ["Test key workflows", "Resolve interface issues", "Prepare deployment"],
      deliverable: "A tested release",
    },
  ],

  contact: {
    eyebrow: "Get in touch",
    heading: ["Have a web project", "in *mind?*"],
    description: "Contact me to discuss a web application, AI integration, e-commerce project or website update.",
    email: person.email,
    emailLabel: "Email",
    socialLabel: "Social profiles",
    phone: person.phone,
    phoneLabel: "Phone",
    locationLabel: "Location",
    location: person.location,
    cta: { label: "Start a project", href: "#contact-form" },
    form: {
      heading: "Tell me about your project",
      fields: {
        name: { label: "Full Name", placeholder: "Your name" },
        email: { label: "Email Address", placeholder: "you@example.com" },
        projectType: {
          label: "Project Type",
          placeholder: "Select a project type",
          options: [
            "Website",
            "Web application",
            "AI integration",
            "Payments or subscriptions",
            "Shopify or e-commerce",
            "AI content generation",
            "WordPress website",
            "Website maintenance or technical SEO",
            "UI/UX or graphic design",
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
    statement: ["Let's build", "a useful web *product.*"],
    tagline: "Full stack development for web applications and digital products.",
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
    yearLabel: "Project timeline",
    categoryLabel: "Category",
    stackLabel: "Project focus",
    featuresLabel: "Key features",
    screenshotsLabel: "Project previews",
    challengesLabel: "Challenges & solutions",
    challengeLabel: "Challenge",
    solutionLabel: "Solution",
    liveLabel: "Visit live site",
    sourceLabel: "View source",
    nextLabel: "Next project",
  },

  notFound: {
    code: "404",
    title: "Page not found",
    description: "The page you're looking for may have moved or no longer exists.",
    cta: "Return home",
  },

  errorPage: {
    title: "Something went wrong",
    description: "An unexpected error interrupted this page. Please try again or return to the home page.",
    retry: "Try again",
    home: "Return home",
  },
};

export default portfolio;
