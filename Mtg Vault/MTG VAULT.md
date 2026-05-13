MTG Vault — Complete Walkthrough

  The Big Picture

  The app is a Magic: The Gathering card browser. It has two pages:
  - / — Home: search, filter, browse cards
  - /card/:id — CardPage: detail view of a single card

  Stack: React + Vite, React Router (navigation), Axios (HTTP), Scryfall API (card data, free, no API key needed).

  ---
  Entry Point

  main.jsx

  createRoot(document.getElementById('root')).render(<App />)
  This is the very first file that runs. It finds the <div id="root"> in index.html and mounts the React app there. Everything you see on screen is React
  rendering into that one div. StrictMode is a dev tool that runs some checks twice to catch bugs early.

  ---
  Routing

  App.jsx

  <BrowserRouter>
    <Routes>
      <Route path="/"        element={<Home />} />
      <Route path="/card/:id" element={<CardPage />} />
    </Routes>
  </BrowserRouter>
  React Router lets you change the URL without reloading the page — it just swaps out which component is shown. BrowserRouter activates this. :id in the
  path is a URL parameter — it can be any value and components can read it. This app doesn't actually use the :id param to fetch the card (it uses state
  instead, explained below), but having it in the URL makes the page bookmarkable and meaningful.

  ---
  API Layer

  src/api/scryfall.js

  All HTTP calls go through this one file. This separation means if you ever change where you get data from, you only touch this file.

  const BASE_URL = 'https://api.scryfall.com'

  searchCards(query) — The main search. Sends GET /cards/search?q=query. Scryfall returns an object with data[] (array of cards), has_more (boolean), and
  next_page (URL string). Used for text searches and filter-only searches.

  getCardByName(name) — Finds a card by fuzzy name match. Not actively used in the UI but was useful for testing.

  getRandomCard() — GET /cards/random. Returns one random card. Used by the Random Card button.

  getCardPrints(printsSearchUri) — Gets all editions/artworks of a card. Each card from Scryfall already contains a prints_search_uri field — you just pass
  it directly. Used by the CardModal.

  getNextPage(nextPageUrl) — Scryfall paginates results at 175 cards per page. When has_more is true, Scryfall gives you the URL for the next page directly.
   This just calls that URL.

  getSetIconUri(setCode) — Gets the SVG icon for a set like "mh2". Uses a cache object (setIconCache) so if two cards are from the same set, the second call
   returns the cached URL instantly without an extra HTTP request. This is a basic optimization pattern.

  ---
  Pages

  src/pages/Home.jsx

  This is the most complex file. It owns all the state and orchestrates the other components.

  State variables:
  const [cards, setCards]           = useState([])     // cartas visíveis na lista
  const [loading, setLoading]       = useState(false)  // loading inicial
  const [loadingMore, setLoadingMore] = useState(false) // loading da próxima página
  const [error, setError]           = useState(null)
  const [showFilter, setShowFilter] = useState(false)
  const [lastQuery, setLastQuery]   = useState('')     // o texto da última pesquisa
  const [hasMore, setHasMore]       = useState(false)
  const [nextPageUrl, setNextPageUrl] = useState(null)
  const [baseCards, setBaseCards]   = useState([])     // resultados SEM filtros
  const [filters, setFilters]       = useState({ colors: [], types: [], rarities: [] })

  Why baseCards exists: When you search "lightning" you get 50 cards. Some are Red, some are White. The filter panel shows only the colors that exist in
  those results. But if you then filter by Red, you'd only see Red cards — and if the filter panel recalculated from those filtered results, White would
  disappear as an option. baseCards freezes the filter options to the original text-search results, so the available filters don't collapse as you apply
  them.

  Why two loading states: If you used the same loading state for "Load More", every time you loaded a new page, loading would become true, and the component
   would unmount the <CardGrid> and show skeletons again — losing your scroll position and causing a jarring UI jump. loadingMore lets the existing cards
  stay on screen while the new ones load.

  buildQuery(query, filters) — Builds a Scryfall query string by combining text + filters:
  - Color: c=RG means "exactly Red and Green"
  - Type: (t:Creature OR t:Instant) — Scryfall query syntax
  - Rarity: (r:rare OR r:mythic)

  runSearch(query, filters, isTextSearch) — Executes the search. The isTextSearch flag controls whether results go into baseCards. It's true only when the
  user types a new text query (via handleSearch), not when filters change.

  handleSearch(query) — Called by SearchBar. Resets filters, sets lastQuery, calls runSearch with isTextSearch=true.

  handleFilterChange(newFilters) — Called by FilterPanel. Updates filters and re-runs the search with the current lastQuery + new filters. Does NOT update
  baseCards.

  handleRandom() — Calls getRandomCard(), puts the result directly into cards[] as a one-element array.

  useLocation + the state trick: When CardPage clicks "Similar Cards", it calls:
  navigate('/', { state: { searchQuery: '...' } })
  This navigates to Home and secretly passes data via state. On Home, useLocation() reads that state and automatically runs the search:
  useEffect(() => {
      if (state?.searchQuery) handleSearch(state.searchQuery)
  }, [state])
  This is how two pages communicate in React Router without a shared database or URL parameters.

  available object:
  const available = baseCards.length === 0
      ? { colors: ALL_COLORS, types: ALL_TYPES, rarities: ALL_RARITIES }
      : {
          colors:   [...new Set(baseCards.flatMap(c => c.colors ?? []))],
          types:    ALL_TYPES.filter(t => baseCards.some(c => c.type_line?.includes(t))),
          rarities: [...new Set(baseCards.map(c => c.rarity))]
      }
  When there are no results yet, all options are enabled. Once you search, the available options are derived from baseCards. flatMap unpacks
  arrays-of-arrays into one flat array. new Set(...) removes duplicates.

  showResults flag:
  const showResults = (lastQuery || hasActiveFilters) && !loading
  A simple boolean that controls whether to show the card list. You don't show results if the user hasn't searched anything and has no filters active.

  ---
  src/pages/CardPage.jsx

  Receives the card data via useLocation().state.card — it was passed when the user clicked a card image in CardItem:
  navigate(`/card/${card.id}`, { state: { card } })
  This is intentional — instead of fetching the card again from the API, you pass the data you already have. Fast and no extra request.

  Double-faced cards: Scryfall represents cards like werewolves with a card_faces array of length 2. Each face has its own name, mana_cost, oracle_text, and
   image_uris. faceIndex state (0 or 1) controls which face is displayed. The flip button toggles between them.

  Blurred background: The card image is used as a full-screen background with CSS filter: blur(). This gives the page a unique visual feel without any extra
   assets.

  Cardmarket prices: Scryfall includes a prices object with eur and eur_foil fields.

  buildSimilarQuery() — The most interesting function in the file. It tries to extract the mechanical "signature" of a card from its oracle text:
  1. Takes the first sentence of the oracle text
  2. Removes mana symbols like {B}, {2}
  3. Splits around numbers and takes what comes after the last number (e.g., "deal 3 damage to any target" → "damage to any target")
  4. Removes generic leading words ("deal", "add", "put")
  5. If the resulting phrase is at least 2 words and 10 chars, uses o:"damage to any target" -!"Lightning Bolt" (oracle text search, excluding the original
  card)
  6. If the phrase is too short, falls back to t:instant c:R -!"Lightning Bolt"

  "Similar Cards" flow: Calls navigate('/', { state: { searchQuery: ... } }) which Home picks up in its useEffect.

  ---
  Components

  SearchBar.jsx

  A controlled input: value={query} + onChange keeps React state in sync with what's typed. Using a <form> wrapper means pressing Enter submits —
  e.preventDefault() stops the browser from doing a real page reload. The ✕ clear button only renders when query is non-empty (conditional rendering).

  CardGrid.jsx

  Pure presentational component. Receives cards[] and renders one CardItem per card. The key={card.id} is required by React — it uses it to efficiently
  update only the cards that changed when the list re-renders.

  CardItem.jsx

  Handles its own flip state (faceIndex) and its own set icon fetch (useEffect on mount). When you click the image, it calls:
  navigate(`/card/${card.id}`, { state: { card } })
  Passing the full card object in state so CardPage doesn't need to re-fetch it.

  CardModal.jsx

  Opens when you click the card image on CardPage. Immediately fetches all prints using card.prints_search_uri. Clicking a print:
  1. Calls onClose() to close the modal
  2. Navigates to /card/<print.id> passing that print's data as state

  e.stopPropagation() on the inner div prevents clicking inside the modal from triggering the overlay's onClick={onClose} — without this, every click inside
   would close the modal.

  FilterPanel.jsx

  The toggle(category, value) function is clean React immutable state update:
  const updated = current.includes(value)
      ? current.filter(v => v !== value)   // remove if present
      : [...current, value]                 // add if absent
  onChange({ ...filters, [category]: updated })
  [category] is a computed key — it lets you reuse the same function for colors, types, and rarities without writing three separate functions.

  Buttons/checkboxes that aren't in available get a disabled class and their onClick is blocked. This way you can't filter by a color that doesn't exist in
  your search results.

  ManaCost.jsx

  const symbols = cost.match(/\{[^}]+\}/g) || []
  Regex: \{ matches {, [^}]+ matches one or more characters that aren't }, \} matches }, the g flag finds all matches. Result: "{2}{B}{B}" → ["{2}", "{B}",
  "{B}"]. Then strips the {} to get "2", "B" and builds Scryfall SVG URLs.

  CardSkeleton.jsx

  No logic — just a div structure that mirrors CardItem's layout. The shimmer animation is pure CSS (@keyframes + background: linear-gradient(...)). Showing
   4 skeletons with [...Array(4)].map(...) is a common React pattern for a fixed-count placeholder.

  ---
  Data Flow Summary

  User types "lightning bolt" → SearchBar calls onSearch()
      → Home: handleSearch() → runSearch(q, {}, isTextSearch=true)
          → scryfall.searchCards("lightning bolt")
          → setCards(results), setBaseCards(results)
          → CardGrid renders cards
              → each CardItem renders with flip + set icon

  User clicks a card image
      → navigate("/card/<id>", { state: { card } })
      → CardPage mounts, reads state.card
      → Blurred bg rendered, card info shown
      → User clicks card image → CardModal opens
          → fetchPrints() called
          → User clicks a print → navigate to that print's CardPage

  User clicks "Similar Cards"
      → buildSimilarQuery() extracts oracle keyword
      → navigate("/", { state: { searchQuery: "..." } })
      → Home's useEffect detects state.searchQuery → auto-runs search