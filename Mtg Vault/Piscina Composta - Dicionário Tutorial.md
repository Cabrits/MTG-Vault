
 ---
  Step 1 — The dictionary (src/i18n.js)

  This is just a plain JS object with two keys: pt and en. Each key holds all the text for that language, identified by a dot-notation key:

  const I18N = {
    pt: {
      'nav.about': 'Sobre',
      'hero.title.l1': 'Água cristalina,',
      // ...
    },
    en: {
      'nav.about': 'About',
      'hero.title.l1': 'Crystal-clear water,',
      // ...
    }
  }

  To add a new piece of text, you add the same key to both pt and en.

  ---
  Step 2 — The Context (src/context/LangContext.jsx)

  React Context is a way to share data across every component without passing props manually. This file creates three things:

  const [lang, setLang] = useState('pt')   // current language, starts as 'pt'
  const t = (key) => I18N[lang][key] ?? key  // lookup function

  t('nav.about') reads I18N['pt']['nav.about'] → returns 'Sobre'. If the key doesn't exist it returns the key itself as a fallback.

  Then it wraps everything in a Provider and exposes { lang, setLang, t } to any component that asks:

  <LangContext.Provider value={{ lang, setLang, t }}>
    {children}
  </LangContext.Provider>

  children means "everything inside this" — which is the entire app.

  ---
  Step 3 — Wrapping the app (src/App.jsx)

  The <LangProvider> wraps every section so they all share the same language state:

  <LangProvider>
    <Header />
    <Hero />
    <Services />
    {/* ... */}
  </LangProvider>

  ---
  Step 4 — Using translations in a component

  Any component calls useLang() to get access to t:

  const { t } = useLang()

  // then in JSX:
  <h2>{t('services.title')}</h2>

  When the language is pt, t('services.title') returns 'Tudo o que a sua piscina precisa.'. When it's en, it returns the English string.

  ---
  Step 5 — The toggle buttons (src/components/Header.jsx)

  The buttons call setLang('pt') or setLang('en'). When setLang is called, React re-renders every component that uses useLang() — which is every section — and they all call t() again with the new language:

  const { lang, setLang, t } = useLang()

  <button onClick={() => setLang('pt')} className={lang === 'pt' ? 'active' : ''}>PT</button>
  <button onClick={() => setLang('en')} className={lang === 'en' ? 'active' : ''}>EN</button>

  The active class just highlights the currently selected language in CSS.

  ---
  Summary of the flow:

  User clicks EN
    → setLang('en')
      → lang state changes to 'en'
        → every component re-renders
          → t('nav.about') now returns 'About' instead of 'Sobre'