# Chinmay Agrawal — Portfolio Website

Personal portfolio website for **Chinmay Agrawal** (3rd Year B.Tech CSE — Big Data, NIIT University), featuring Big Data Engineering, UI/UX Design, and Game Development.

## Highlights

- **3D Interactive Wireframe Keyboard Background** — Three.js orthographic `12×20` frustum keycap matrix with raycasted hover wave lift, asymmetric spring damping, idle diagonal sweep, twinkling grid dots, and ambient floating particles.
- **Tech Stack Portal Hub** — 24-logo inverted pyramid (`Python`, `Java`, `Scala`, `SQL`, `Apache Spark`, `PySpark`, `Hadoop`, `Kafka`, `Jenkins`, `MongoDB`, `Cassandra`, `Pandas`, `Plotly`, `Streamlit`, `Git`, `GitHub`, `Unity`, `Unreal Engine`, `Blender`, `Google Colab`, `Figma`, `Framer`, `Notion`, `Adobe After Effects`) floating over a real-time Three.js 3D mechanical Arc Reactor with translucent brand-gradient hover tiles.
- **Interactive Project Metrics** — *NYC Yellow Taxi Analytics Pipeline* KPI summary and weekday vs. weekend average fare comparison built from verified project metrics.
- **What I Do & Experience Timeline** — Corner-bracketed expanding discipline cards and scroll-linked glowing experience timeline.
- **Responsive & Accessible** — Tested across `1440px`, `1024px`, `768px`, and `390px` viewports with `prefers-reduced-motion` support, semantic landmarks, and keyboard navigation.

## Tech Stack

- **React 19** + **TypeScript** + **Vite 8**
- **Three.js** (3D wireframe keyboard background)
- **GSAP + ScrollTrigger** & **Lenis** (animations & smooth scrolling)
- **Lucide React** (icons)
- **Vanilla CSS** design tokens (`Geist` font via Google Fonts)

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check and build for production (dist/)
npm run preview  # Preview production build locally
```

*(On Windows PowerShell where script execution policy restricts `npm`, use `npm.cmd` instead.)*

## Adding Your Profile Picture & Resume PDF

- **Profile Picture:** Drop your portrait photo at `public/profile.jpg` — the **About Me** frame displays it automatically with a glowing lavender ring (falling back to a clean monogram placeholder if absent).
- **Resume PDF:** The **Resume** button opens a printable/saveable summary modal. To link a direct downloadable PDF instead, place your file at `public/resume.pdf`.

## Security Note

- No API keys, tokens, passwords, or `.env` files are used or committed.
- `.gitignore` excludes environment files, keys, certificates, `node_modules/`, `dist/`, `.vercel/`, and local editor files.
