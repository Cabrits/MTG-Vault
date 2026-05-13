

Here's the full breakdown.

  ---
  1. How the project runs

  Stack: React + Vite. Vite is the dev server and bundler. You start everything with:
  npm run dev   # → localhost:5173

  Entry chain — three files in sequence:

  index.html → this is the actual HTML page served to the browser. It has one important div:
  <div id="root"></div>
  ...and loads src/main.jsx as the entry script. It also loads the Google Fonts (Manrope, Cormorant Garamond) in the <head>.

  src/main.jsx → React's entry point. It finds that #root div and mounts the app into it:
  createRoot(document.getElementById('root')).render(<App />)
  It also imports index.css here — that's the only CSS import in the whole project.

  src/App.jsx → the root component. It imports every section and stacks them in order:
  <LangProvider>          ← language system wraps everything
    <Header />
    <main>
      <Hero />
      <About />
      <Services />
      <Process />
      <Gallery />
      <BeforeAfter />
      <FAQ />
      <Contact />
    </main>
    <Footer />
  </LangProvider>

  ---
  2. File structure

  piscina-composta/
  ├── index.html                   ← HTML shell
  ├── public/
  │   └── assets/                  ← images (logo-full.jpeg, logo-mark.jpeg, before/after photos)
  └── src/
      ├── main.jsx                 ← mounts React
      ├── index.css                ← all CSS (one file, ~1100 lines)
      ├── i18n.js                  ← all text in PT and EN
      ├── App.jsx                  ← root, section order
      ├── context/
      │   └── LangContext.jsx      ← language state + t() function
      └── components/
          ├── Header.jsx
          ├── Hero.jsx
          ├── About.jsx
          ├── Services.jsx
          ├── Process.jsx
          ├── Gallery.jsx
          ├── BeforeAfter.jsx
          ├── FAQ.jsx
          ├── Contact.jsx
          ├── Footer.jsx
          └── Counter.jsx          ← animated number counter (used by Hero + About)

  ---
  3. Language system

  Three moving parts:

  src/i18n.js — a plain JS object, two keys pt and en, each holding every piece of text keyed by a dot-notation string:
  const I18N = {
    pt: { 'nav.about': 'Sobre', 'hero.title.l1': 'Água cristalina,' ... },
    en: { 'nav.about': 'About', 'hero.title.l1': 'Crystal-clear water,' ... }
  }

  src/context/LangContext.jsx — creates a React Context that holds lang state (starts as 'pt') and a lookup function t:
  const [lang, setLang] = useState('pt')
  const t = (key) => I18N[lang][key] ?? key
  t('nav.about') returns 'Sobre' in PT or 'About' in EN.

  Header.jsx — has two buttons. Clicking one calls setLang('pt') or setLang('en'). That triggers a re-render of every component that uses useLang(), which is all of them. They all call t() again and return the
   new language's text.

  ---
  4. Scroll animations (rv())

  Every component (except Header and Counter) uses Framer Motion and a helper called rv:

  const rv = (delay = 0) => ({
    initial:     { opacity: 0, y: 24 },       // starts invisible, 24px below
    whileInView: { opacity: 1, y: 0 },        // animates to visible when scrolled into view
    viewport:    { once: true, margin: '-60px 0px' },  // fires 60px before entering viewport, only once
    transition:  { duration: 0.9, delay: delay * 0.08, ease: [0.16, 1, 0.3, 1] },
  })

  You use it like this:
  <motion.h2 {...rv(1)}>Title</motion.h2>
  <motion.p  {...rv(2)}>Paragraph</motion.p>

  The number passed to rv() is the stagger delay — rv(0) fires immediately, rv(1) fires after 80ms, rv(2) after 160ms, etc. This makes child elements appear one after another instead of all at once.

  About.jsx has a slightly different version that also animates horizontal movement (x) for the visual panel sliding in from the left.

  ---
  5. Counter component

  Used in Hero and About for the animated numbers (12+, 480+, 98%, etc).

  <Counter value={480} />

  It uses IntersectionObserver — when the element scrolls 40% into view, it starts an animation loop using requestAnimationFrame. The number counts from 0 to the target using a cubic ease-out curve over
  1400ms. The animated.current ref ensures it only runs once even if you scroll away and back.

  ---
  6. BeforeAfter slider

  The most complex component. Uses three useRefs — one for the stage container, one for the "after" image div, one for the drag handle.

  Drag logic: mousedown/touchstart on the stage sets dragging = true. mousemove/touchmove on window (not just the stage, so drag doesn't break if cursor leaves) calls setPos(clientX). mouseup/touchend sets
  dragging = false.

  setPos converts the cursor's X position into a percentage of the container width and applies it two ways:
  afterRef.current.style.clipPath = `inset(0 0 0 ${pct}%)`  // hides the after image from the left
  handleRef.current.style.left = `${pct}%`                   // moves the drag handle

  Auto-demo: A second IntersectionObserver fires when the stage is 40% visible. It animates the handle from 50% → 28% (revealing before) and back to 50%, using requestAnimationFrame with the same cubic ease —
  so the user sees the effect even without interacting.

  ---
  7. Each section

  ┌─────────────┬────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
  │  Component  │                                                                What it does                                                                │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Header      │ Fixed nav, becomes opaque on scroll (scrollY > 30), has the PT/EN toggle                                                                   │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Hero        │ Full-height intro, animated water SVG layers + caustics effect, stats card                                                                 │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ About       │ Two-column: animated ripple visual on left, text + counters on right                                                                       │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Services    │ 4-card grid with SVG icons, title, description, 3 feature bullets each                                                                     │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Process     │ 4-step numbered horizontal track                                                                                                           │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Gallery     │ CSS grid of 6 image placeholders in varying sizes                                                                                          │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ BeforeAfter │ Drag slider comparing before/after pool photos                                                                                             │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ FAQ         │ Accordion list — clicking a question toggles it open/closed via useState(null)                                                             │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Contact     │ Info panel (phone, email, address, hours) + contact form. Form doesn't actually send anywhere yet — it just shows a ✓ for 1.8s then resets │
  ├─────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Footer      │ 4-column layout: brand, nav links, service links, contact + social icons                                                                   │
  └─────────────┴────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

  ---
  8. CSS

  Everything is in one file: src/index.css. Key sections:

  - CSS variables at the top (--brand-blue, --brand-dark, etc) — change these to retheme the whole site
  - Reset + base — box-sizing, font defaults, smooth scroll
  - .container — max-width 1200px, centered, horizontal padding
  - .section-head — reused heading block across all sections
  - .eyebrow — the small uppercase label above each section title
  - Wave animations — .water-layer, .water-1/2/3, @keyframes waveDrift1/2/3
  - Each section has its own block named after the class (.hero, .about, .services, etc)
  - Media queries at the bottom handle mobile layout