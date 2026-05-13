

1. Detecting the scroll
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  Every time the user scrolls, it checks if they're more than 30px from the top. If yes, scrolled becomes true.
  If they scroll back up, it goes back to false.

  2. Applying a CSS class based on that state
  <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
  When scrolled is true, the header gets the extra class scrolled. When false, it's just site-header.

  3. CSS does the visual work
  /* default — blue/transparent state */
  .site-header:not(.scrolled) .brand-text .top { color: white; }

  /* scrolled — white navbar state */
  .site-header.scrolled .nav-link { color: var(--azul); }
  The CSS targets .scrolled or :not(.scrolled) to change colors, backgrounds, shadows — anything visual.

  4. Logo swap is done in JSX
  src={scrolled ? '/assets/logo-full2.png' : '/assets/logo-fullw.png'}
  Since React re-renders when state changes, the src just switches automatically when scrolled flips.

  So the pattern is: scroll event → state change → class on the element → CSS reacts + JSX re-renders. The CSS
  handles colors and backgrounds, JSX handles anything that needs a different value (like the image src).