# Aadarsh Aaryan — Personal Portfolio

Personal developer portfolio for **Aadarsh Aaryan**, a Computer Science and Engineering diploma student, full-stack developer, and visual designer based in Bihar, India. The site presents background information, projects, a 2D/3D logo showcase, service estimates, and a client-side WhatsApp project inquiry flow, enhanced with an interactive Three.js liquid-chrome ghost mascot and cursor-reactive background grid.

**Live Website:** [https://aadarshaaryan.github.io/](https://aadarshaaryan.github.io/)  
**Repository:** [aadarshaaryan/aadarshaaryan.github.io](https://github.com/aadarshaaryan/aadarshaaryan.github.io)

## Table of Contents

- [Aadarsh Aaryan — Personal Portfolio](#aadarsh-aaryan--personal-portfolio)
  - [Table of Contents](#table-of-contents)
  - [Preview](#preview)
  - [Features](#features)
    - [Sections \& Content](#sections--content)
    - [Visual \& Progressive 3D Experience](#visual--progressive-3d-experience)
    - [SEO, Accessibility \& Performance](#seo-accessibility--performance)
  - [Tech Stack](#tech-stack)
  - [Project Structure](#project-structure)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation \& Local Development](#installation--local-development)
    - [Available Scripts](#available-scripts)
  - [Deployment](#deployment)
    - [GitHub Pages (Primary Hosting)](#github-pages-primary-hosting)
    - [Domain Configuration](#domain-configuration)
    - [Alternative Hosting Configs Included](#alternative-hosting-configs-included)
  - [Customization](#customization)
  - [Contact \& Social Links](#contact--social-links)
  - [License \& Copyright](#license--copyright)
  - [Disclaimer](#disclaimer)

## Preview

![Aadarsh Aaryan Portfolio Preview](./public/homepagepreview.png)

> The screenshot above is included from `public/homepagepreview.png`.

## Features

### Sections & Content
- **Hero (`#home`)**: Introduction, primary CTAs (**View Projects** and **Contact Me**), and a reserved mascot slot that responds to hover/focus on the Contact button.
- **About (`#about`)**: Biography, **View Resume** / **Download Resume** links (`public/aadarsh-aaryan-resume.pdf`), education details, internship experience, certifications, and a concise quick-overview Q&A block.
- **Skills (`#skills`)**: Technical toolkit grouped by honest comfort level (`ESTABLISHED`, `COMFORTABLE USING`, `LEARNING (BEGINNER)`, and `LEARNING`).
- **Projects (`#projects`)**: Selected client and personal projects with status badges, optional live/repository buttons (disabled cleanly when URLs are not yet public), and a horizontal scrollable **2D Logos & 3D Motion Visuals** reel (`public/logos/`) with `preload="none"` video loading and lazy images.
- **Services & Pricing (`#services`)**: Six current service categories with editable starting estimates, scope notes, in-section search filtering, progress indicators, keyboard navigation (`ArrowLeft` / `ArrowRight`), and a **Skip** control. Desktop uses a pinned horizontal GSAP ScrollTrigger showcase; mobile uses a touch-friendly horizontal carousel without scroll hijacking.
- **Contact (`#contact`)**: Direct WhatsApp (marked as preferred), phone, email, and social links, plus a validated client-side inquiry form that generates a reviewable, copyable, `encodeURIComponent`-encoded WhatsApp message locally without a backend server. Includes footer disclaimer and copyright notices with a dynamic year.

### Visual & Progressive 3D Experience
- **Progressive 3D Ghost Mascot**: Renders immediately with a lightweight static chrome fallback (`public/ghost-mascot.png`), then dynamically imports `HeroScene` (`React.lazy`) only when WebGL is supported, motion/connection settings allow it, the Hero slot is in/near the viewport, and the user interacts or an idle window elapses.
- **Interactive 3D Animations**: Hollow draped cloth ghost mesh with smooth procedural vertex deformation, synced blinking, pointer-tracking pupils, hover expressions (`^ ^` closed eyes, open smile, cheek glow, neon-green hearts), and `webglcontextlost` recovery back to the static fallback.
- **Deferred Scene Enhancements**: Uses a zero-network procedural equirectangular reflection environment (`src/scenes/studioEnv.js`) and single-draw-call radial floor shadow (`src/scenes/StudioLighting.jsx`) on the first frame. On desktop after initial rendering, `@react-three/drei` `<Environment preset="city" />` and `<ContactShadows />` load lazily via `src/scenes/CityEnhancements.jsx`. WebGL pauses automatically when `#home` scrolls off-screen.
- **Branded Preloader (`BuilderLoader`)**: Displays the static ghost mascot, animated orbital rings, rotating founder thoughts, and real shell readiness (`uiHydrated && fontsReady`) without blocking on WebGL or HDR loading.
- **Interactive Background Grid**: Lightweight Canvas 2D character field (`0 1 { } [ ] < > / \ + * ; : =`) with localized wave displacement and emerald glow on pointer move/touch, respecting `prefers-reduced-motion` and staying non-blocking (`pointer-events: none`).
- **Custom 404 Page (`404.html`)**: Dedicated multi-page entry with a confused mascot variant, `noindex, nofollow` metadata, and return links.

### SEO, Accessibility & Performance
- Semantic HTML landmarks, skip-to-content link, keyboard-accessible controls, visible focus indicators, and static HTML fallback content inside `#root` for crawlers without JS execution.
- Canonical metadata, Open Graph & Twitter/X card tags, JSON-LD structured data (`WebSite`, `WebPage`, `BreadcrumbList`, `Person`, `Service`, `ItemList` of projects), `public/robots.txt`, `public/sitemap.xml`, and `public/llms.txt`.
- Non-blocking Google Fonts (`Inter`, `Space Grotesk`) with `display=optional`, lazy-loaded below-the-fold sections (`Projects`, `Services`, `Contact`), desktop-only dynamic `gsap` / `ScrollTrigger` loading, and native `IntersectionObserver` scroll reveals.

## Tech Stack

| Category | Technology | Role |
| :--- | :--- | :--- |
| Core UI | **React (`^19.3.1`)** & **React DOM (`^19.3.1`)** | Component architecture, lazy code splitting, and client-side rendering |
| Build Tool | **Vite (`^8.4.5`)** & **@vitejs/plugin-react (`^6.3.1`)** | Dev server, multi-entry production bundling (`index.html`, `404.html`), and `VITE_SITE_URL` replacement |
| Styling | **Tailwind CSS (`^4.3.5`)** & **@tailwindcss/vite (`^4.3.5`)** | Utility-first dark chrome/emerald responsive styling |
| 3D Rendering | **Three.js (`^0.188.0`)** | Procedural geometry, physical materials, `PMREMGenerator`, and WebGL rendering |
| 3D Integration | **@react-three/fiber (`^9.8.2`)** | React renderer for the Three.js hero and 404 scenes |
| Deferred 3D Extras | **@react-three/drei (`^10.7.9`)** | Lazy-loaded `<Environment preset="city" />` and `<ContactShadows />` on desktop |
| Animation | **GSAP (`^3.15.1`)** | Dynamically loaded `ScrollTrigger` pinned horizontal showcase in desktop `Services` |
| Icons | **Lucide React (`^1.96.0`)** | UI icons across navigation, sections, and controls |
| Linting | **ESLint (`^10.17.0`)** | Code quality checks with React Hooks and React Refresh rules |

## Project Structure

```text
.
├── .env.example                 # Optional VITE_SITE_URL domain override example
├── .gitignore
├── 404.html                     # Dedicated custom 404 entry page
├── eslint.config.js             # ESLint flat configuration
├── index.html                   # Primary entry with SEO metadata, JSON-LD, and static HTML fallback
├── netlify.toml                 # Optional Netlify headers, caching, and 404 redirect config
├── package.json
├── package-lock.json
├── vercel.json                  # Optional Vercel headers, caching, and 404 routing config
├── vite.config.js               # Dual HTML inputs and VITE_SITE_URL replacement plugin
├── public/
│   ├── aadarsh-aaryan-resume.pdf
│   ├── favicon.ico
│   ├── favicon.png
│   ├── ghost-mascot.png         # Lightweight static fallback rendered from mascot geometry
│   ├── llms.txt                 # Concise portfolio overview for AI discovery aids
│   ├── og-preview.png           # Open Graph / social share image
│   ├── robots.txt
│   ├── sitemap.xml
│   └── logos/                   # 2D logo images and 3D logo motion videos
└── src/
    ├── main.jsx                 # App entry point
    ├── notFoundMain.jsx         # 404 entry point
    ├── RootRouter.jsx           # Pathname switcher between App and NotFound
    ├── App.jsx                  # Main layout, BuilderLoader orchestration, Hero, About, Skills
    ├── index.css                # Tailwind import, fonts, keyframes, reveal & reduced-motion rules
    ├── App.css
    ├── components/
    │   ├── BackgroundGrid.jsx   # Interactive Canvas 2D programming-character background
    │   ├── BuilderLoader.jsx    # Branded loading screen with orbital frame & rotating thoughts
    │   ├── GhostMascotFallback.jsx
    │   ├── Navbar.jsx           # Responsive header with scroll-spy & mobile menu
    │   └── ScrollAnimations.jsx # IntersectionObserver reveal handler
    ├── config/
    │   ├── logosConfig.js       # Data list for 2D/3D logo showcase items
    │   └── siteConfig.js        # Central owner, contact, skills, projects, services & pricing data
    ├── hooks/
    │   ├── useIsMobile.js       # Media-query hooks for mobile & reduced motion
    │   └── useProgressive3D.js  # WebGL support, network/motion gating & idle/interaction trigger
    ├── pages/
    │   └── NotFound.jsx         # Custom 404 page with confused mascot
    ├── scenes/
    │   ├── AmoebaMascot.jsx     # Procedural hollow cloth ghost, eyes, smile & neon hearts
    │   ├── CityEnhancements.jsx # Lazy Drei Environment & ContactShadows wrapper
    │   ├── HeroScene.jsx        # Main WebGL scene with offscreen pause & context-loss recovery
    │   ├── NotFoundScene.jsx    # 404 WebGL scene
    │   ├── StudioLighting.jsx   # Single-draw-call radial SoftFloorShadow
    │   └── studioEnv.js         # Zero-network procedural studio/city PMREM environment
    ├── sections/
    │   ├── Contact.jsx          # Direct channels, WhatsApp inquiry form & footer notices
    │   ├── Projects.jsx         # Project list & horizontal 2D/3D logo showcase
    │   └── Services.jsx         # Searchable Services & Pricing showcase
    └── utils/
        └── whatsapp.js          # Reusable URL-encoded WhatsApp link & message formatters
```

## Getting Started

### Prerequisites
- **Node.js** (LTS recommended; compatible with Vite 8 and React 19)
- **npm** (included with Node.js)

### Installation & Local Development

1. Clone the repository:
   ```bash
   git clone git@github.com:aadarshaaryan/aadarshaaryan.github.io.git
   cd aadarshaaryan.github.io
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

### Available Scripts

All scripts match `package.json`:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build the production static bundle into `dist/` |
| `npm run preview` | Serve the production `dist/` bundle locally |
| `npm run lint` | Run ESLint across the repository |

## Deployment

### GitHub Pages (Primary Hosting)

This portfolio is hosted on **GitHub Pages** at:

**https://aadarshaaryan.github.io/**

The project uses Vite to generate an optimized production build in the `dist/` directory.

To build the website locally:

```bash
npm install
npm run build
```

The generated `dist/` directory contains the production-ready website.

GitHub Pages deployment is managed through the repository's configured publishing source. Refer to **Settings → Pages** in the GitHub repository for the active deployment configuration.

### Domain Configuration

The default site URL is `https://aadarshaaryan.github.io/`.

To use a different domain, configure `VITE_SITE_URL` without a trailing slash before building:

```bash
VITE_SITE_URL=https://your-domain.example npm run build
```

The custom `siteUrlPlugin` in `vite.config.js` updates the relevant canonical URLs, Open Graph metadata, and SEO-related files during the build.

GitHub Pages publishes the site at the repository's configured publishing source. The exact publishing source is controlled in the repository's **Settings → Pages** configuration, so check that setting when changing deployment arrangements. For this Vite project, the production site files are generated in `dist/` by `npm run build`. Make sure the configured GitHub Pages publishing source receives the contents of that build output.

### Alternative Hosting Configs Included
The repository also includes ready-to-use configuration files for static hosts that support custom HTTP `404` status responses and immutable asset caching:
- `netlify.toml`: Builds `dist/` with `npm run build`, sets security/cache headers, and serves `/404.html` with status `404`.
- `vercel.json`: Sets security/cache headers and serves `/404.html` with status `404` for unmatched routes.

## Customization

- **Owner info, contact details, resume path, skills, education, projects & services**: Edit `src/config/siteConfig.js`.
- **2D / 3D logo showcase items**: Add image or video files inside `public/logos/` and update `LOGO_SHOWCASE` in `src/config/logosConfig.js`.
- **WhatsApp message templates & URL encoding**: Edit `src/utils/whatsapp.js`.
- **3D ghost mascot & lighting**: Edit `src/scenes/AmoebaMascot.jsx`, `src/scenes/HeroScene.jsx`, `src/scenes/studioEnv.js`, `src/scenes/StudioLighting.jsx`, and `src/scenes/CityEnhancements.jsx`.
- **Progressive 3D gating rules**: Edit `src/hooks/useProgressive3D.js`.
- **Preloader thoughts & orbital framing**: Edit `src/components/BuilderLoader.jsx`.
- **Background character grid**: Edit `src/components/BackgroundGrid.jsx`.
- **Typography, theme & CSS animations**: Edit `src/index.css`.
- **SEO metadata, structured data & static fallback HTML**: Edit `index.html`, `404.html`, `public/robots.txt`, `public/sitemap.xml`, and `public/llms.txt`.
- **Social preview, favicon & resume assets**: Replace `public/og-preview.png`, `public/favicon.png`, `public/favicon.ico`, `public/ghost-mascot.png`, or `public/aadarsh-aaryan-resume.pdf`.

## Contact & Social Links

- **Website:** [https://aadarshaaryan.github.io/](https://aadarshaaryan.github.io/)
- **WhatsApp (Preferred):** [https://wa.me/919473494484](https://wa.me/919473494484)
- **Email:** [aadarshdevstudio@gmail.com](mailto:aadarshdevstudio@gmail.com)
- **Instagram:** [https://www.instagram.com/aadarshdevstudio/](https://www.instagram.com/aadarshdevstudio/)
- **Facebook:** [https://www.facebook.com/aadarshdevstudio/](https://www.facebook.com/aadarshdevstudio/)
- **LinkedIn:** [https://www.linkedin.com/in/aadarsh-aaryan-329308415](https://www.linkedin.com/in/aadarsh-aaryan-329308415)
- **GitHub:** [https://github.com/aadarshaaryan](https://github.com/aadarshaaryan)
- **X:** [https://x.com/aadarshaaryan](https://x.com/aadarshaaryan)
- **Youtube:** [https://www.youtube.com/@CodeWithAadarshAaryan](https://www.youtube.com/@CodeWithAadarshAaryan)
- **Fiverr:** [https://www.fiverr.com/aadarshaaryan](https://www.fiverr.com/aadarshaaryan)
- **Telegram:** [https://t.me/Aadarsh_Aaryan](https://t.me/Aadarsh_Aaryan)

## License & Copyright

**© Aadarsh Aaryan. All rights reserved.**

This repository and portfolio are **not** released as open-source software and are **not** distributed under the MIT License or any similar permissive license. Making the repository publicly viewable on GitHub does not, by itself, grant permission to reuse its original materials.

All original source code, designs, layouts, graphics, branding elements, logos, written content, animations, and 3D assets in this repository are protected by applicable intellectual property laws. You may not copy, reproduce, redistribute, modify, commercially exploit, or claim ownership of these materials without prior written permission from the respective rights holder.

Third-party libraries, dependencies, frameworks, fonts, icons, trademarks, logos, and external linked resources remain the property of their respective owners and are governed by their own licenses and terms.

## Disclaimer

The information displayed on this website—including service offerings, indicative starting pricing, features, project statuses, and availability—is subject to change without prior notice. Some details may become outdated over time. Please contact directly to confirm current services, pricing, and availability.

**[WhatsApp](https://wa.me/919473494484)** is the recommended contact channel for inquiries and confirmations.
