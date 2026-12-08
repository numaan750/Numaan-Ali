# 3D Developer Portfolio

A cinematic, fully responsive portfolio built with **Next.js 16 (App Router), JavaScript, Tailwind CSS 4, Three.js, React Three Fiber and GSAP**. One shared WebGL scene evolves as you scroll: a glass orb in the hero drifts behind the About portrait, unfolds into a technology universe, gives way to drifting interface panes, draws a 3D pathway through the process steps and resolves into a metal ring around the contact call to action.

Everything a visitor reads comes from **one file: `src/data/portfolio.js`**.

> JavaScript only — no `.ts`/`.tsx` files, no `tsconfig.json`, no TypeScript dependency. `npm run check:js` verifies this.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (React, Hooks/React Compiler rules, accessibility, Next.js) |
| `npm run check:js` | Fails if any TypeScript file or dependency appears |
| `npm run verify` | `check:js` + `lint` + `build` |

Requires Node.js 20.9 or newer.

---

## Editing your content

Open `src/data/portfolio.js`. The top of the file has an editing guide; the short version:

- **Headings are arrays** — one entry per line. Wrap words in `*asterisks*` for the accent colour: `["Building digital", "*experiences*", "beyond the ordinary."]`.
- **Empty strings hide things.** A social profile, live URL or GitHub URL set to `""` is not rendered anywhere, so the site never ships a dead link.
- **Stats are never invented.** A stat with `value: null` is hidden. `Technologies in my toolkit` is computed from your skills list, so it is always true.
- **All sample content is a placeholder** — projects, companies, education and the portrait. Replace it before publishing.

| Key | Controls |
| --- | --- |
| `person` (top of file) | Name, initials (monogram), role, location, time zone (footer clock), email |
| `site` | Production URL, language/locale, logo and favicon paths |
| `seo` | Title, title template, description, keywords, optional custom OG image, X handle |
| `ui` | Shared interface labels (skip link, menu, back to top, cursor label…) |
| `intro` | Intro lines, skip label, milestone labels |
| `navigation`, `navbar` | Menu items and the "Let's Talk" button |
| `availability` | Availability dot + label (nav, hero, menu, contact) |
| `hero` | Greeting, heading, description, both CTAs, detail pairs |
| `about`, `stats` | Introduction, expertise list, portrait, statistics |
| `skillsSection`, `skillCategories`, `skills` | Skills copy, categories (one orbit each) and technologies |
| `projectsSection`, `projects` | Project showcase copy and every project |
| `experienceSection`, `experience`, `education` | Timeline and education |
| `processSection`, `process` | Workflow steps |
| `contact` | Contact copy, form labels, project types, validation and status messages, email subject |
| `socialLinks` | Profiles (text links) |
| `footer`, `projectPage`, `notFound`, `errorPage` | Remaining labels |

Section ids (`#home`, `#about`, `#skills`, `#projects`, `#experience`, `#process`, `#contact`) are fixed in the components — keep `navigation` hrefs pointing at them.

### Adding a project

Append one object to the `projects` array (copy an existing one). That's all: the card, the case-study page at `/projects/<slug>`, its metadata, social image, sitemap entry and footer link are generated automatically. `slug` must be unique and URL-safe.

### Images and files

All image paths are set in `portfolio.js` and point into `/public`:

- `public/images/profile/` — your portrait (set `about.image`; use `""` for a monogram instead)
- `public/images/projects/<slug>/` — cover + screenshots (16:10 works best)
- `public/images/branding/` — logo and favicon (SVG)

The included SVGs are placeholder illustrations. Replace them with real screenshots (JPG/PNG/WebP/AVIF are optimised automatically by `next/image`).

**Résumé:** drop your CV at `public/resume.pdf`. The "Download Resume" button appears only when that file exists (checked at build time), so it is never a dead link.

---

## Contact form

The form validates on the client and again on the server (one shared Zod schema), and only reports success when the email provider confirms delivery. Spam protection: honeypot field, minimum fill time, same-origin check, payload size limit and a best-effort rate limit (5 messages / 10 minutes per IP and server instance).

Delivery uses [Nodemailer](https://nodemailer.com/) with Gmail SMTP. Copy `.env.example` to `.env.local` and set:

```bash
EMAIL=you@gmail.com
APP_PASSWORD=your_16_character_google_app_password
```

Create the app password in your Google Account after enabling 2-Step Verification. Use the same Gmail address for `EMAIL`; submissions are delivered to that inbox, and replying to a notification replies to the person who submitted the form. Never use your regular Gmail password or commit `.env.local`. Until both values are set, the form shows an honest setup notice and the API answers `503 not_configured`. Restart `npm run dev` (or redeploy) after changing them.

---

## Customising the look

| File | Purpose |
| --- | --- |
| `src/app/globals.css` | **Design tokens** (colours, spacing, easing) as CSS variables, Tailwind theme mapping, all component styles. The WebGL scene reads the colour tokens at runtime, so changing `--accent` recolours the 3D too. |
| `src/config/motion.js` | Animation timing, intro duration limits, smooth-scroll feel, magnetic strength, custom cursor on/off |
| `src/config/scene.js` | Camera, quality tiers (pixel ratio, particle counts, glass type, which compositions run) |
| `src/config/site.js` | Technical settings (section ids, theme colour) |

Set `motionConfig.intro.enabled = false` to skip the intro entirely.

### Quality tiers

The device gets a starting tier (`high`, `medium`, `low`) from screen size, input type, CPU cores, memory and Save-Data. At runtime, frame rate is monitored: the pixel ratio drops first, then the tier. Add `?quality=high` (or `medium`/`low`) to the URL to pin a tier while testing on specific hardware.

| Tier | Glass | Extras |
| --- | --- | --- |
| high | Real refraction (transmission material) | Panes, 3D process pathway, interactive universe |
| medium | Fresnel glass shader | Panes, pathway, interactive universe |
| low (phones, Save-Data) | Fresnel glass shader | Fewer particles; SVG process path instead of WebGL |

---

## How it works

```
src/
├── app/                     routes (layout, home, /projects/[slug], api/contact, og, sitemap, robots, manifest)
├── components/
│   ├── layout/              Navbar, MobileMenu, Footer, LocalTime, BackToTop
│   ├── sections/            Hero, About, Skills, Projects, Experience, Process, Contact (+ client helpers)
│   ├── three/               SceneRoot → SceneCanvas and one composition per section, shaders
│   ├── animations/          IntroAnimation, TextReveal, ScrollReveal, MagneticButton, CustomCursor…
│   ├── ui/                  Button, SectionHeading, ProjectCard, SkillCard, GeoMark, SocialLinks…
│   └── providers/           AnimationProvider (GSAP), SmoothScrollProvider (Lenis)
├── data/portfolio.js        ← all content
├── hooks/                   useMediaQuery, useReducedMotion, useScrollProgress
├── lib/                     content selectors, SEO, validation, store, geometry, boot script
└── config/                  site, motion, scene
```

- **Server Components by default.** Sections render as HTML on the server; small client components add motion and interactivity. All copy is real, crawlable HTML — nothing important lives only in WebGL.
- **One canvas.** A single fixed, full-viewport WebGL canvas renders every composition. Each section places an invisible `data-scene-anchor` box in its layout; the scene maps those boxes to 3D space every frame, so CSS stays in charge of responsive layout and the 3D follows it.
- **One clock.** Lenis, ScrollTrigger and the WebGL frame all run on GSAP's ticker, so anchored 3D objects never lag the page by a frame. Rendering pauses when the tab is hidden or the mobile menu covers the page, and off-screen compositions are skipped.
- **The intro** is CSS 3D (the same icosahedron as the logo), visible on first paint, and shows four real milestones: interface hydrated, fonts loaded, 3D engine downloaded, first frame rendered. It waits at least 1.9 s and at most 3.6 s, can be skipped by button, wheel, touch or keys, and never plays for reduced motion, deep links (`/#projects`) or client-side navigation. A failsafe reveals the page if scripts never run.

---

## Accessibility and fallbacks

- Skip link, visible focus styles, semantic landmarks and heading order, labelled form fields with linked errors.
- Mobile menu: `role="dialog"`, focus trap, Escape to close, focus returned to the toggle, background made `inert`, scroll locked.
- Skills: every technology is a real button (hover, focus or tap); the details panel is announced politely.
- `prefers-reduced-motion`: no intro, no smooth scrolling, no custom cursor or magnetic effects, static 3D.
- No WebGL (or a lost context): CSS versions of the orb, universe and ring appear automatically; everything still works.
- No JavaScript: all content is visible and readable.

---

## SEO

Metadata (title template, description, canonical URLs, Open Graph, Twitter cards) is built from `portfolio.js`. Also included: JSON-LD (`Person` on the home page, `CreativeWork` per project), `sitemap.xml`, `robots.txt`, a web manifest, a generated 1200×630 social image for the home page (`/og`, or your own via `seo.ogImage`) and one per project.

Set your real domain in `site.url` (or `NEXT_PUBLIC_SITE_URL`) so canonical links and the sitemap point at it. A bare host such as `localhost:3000` is accepted and normalised.

---

## Deploying to Vercel

1. Push the project to a Git repository and import it in Vercel (framework preset: Next.js — no extra settings).
2. Add the environment variables from `.env.example` under **Project → Settings → Environment Variables**.
3. Deploy. Redeploy after changing environment variables or `portfolio.js`.

While `site.url` still holds the placeholder, Vercel's production domain is used automatically for canonical links.

---

## Notes

- **ESLint 9** is used on purpose: `eslint-plugin-react` and `eslint-plugin-jsx-a11y` don't support ESLint 10 yet. npm prints a support-window notice for ESLint 9; it is harmless.
- The console shows one `THREE.Clock … deprecated` warning. It comes from React Three Fiber's internals with three r187 and goes away when R3F updates.
- There is no route-level `loading.jsx`: every page is statically generated, and a loading boundary made Next.js stream a fallback before the real page. The intro is the loading experience.
- The rate limiter is in-memory. For strict limits across serverless instances, back it with a shared store (for example Upstash Redis).
