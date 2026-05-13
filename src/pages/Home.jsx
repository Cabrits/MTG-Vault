import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import SearchBar from '../components/SearchBar.jsx'
import CardGrid from '../components/CardGrid.jsx'
import FilterPanel from '../components/FilterPanel.jsx'
import CardSkeleton from '../components/CardSkeleton.jsx'
import { searchCards, getRandomCard, getNextPage } from '../api/scryfall'

const ALL_TYPES = ['Creature', 'Instant', 'Sorcery', 'Enchantment', 'Artifact', 'Planeswalker', 'Land']
const ALL_COLORS = ['W', 'U', 'B', 'R', 'G']
const ALL_RARITIES = ['common', 'uncommon', 'rare', 'mythic']

function Home() {
    const [cards, setCards] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [showFilter, setShowFilter] = useState(false)
    const [lastQuery, setLastQuery] = useState('')
    const [hasMore, setHasMore] = useState(false)         // indica se há mais páginas de resultados
    const [nextPageUrl, setNextPageUrl] = useState(null)  // URL da próxima página do Scryfall
    const [loadingMore, setLoadingMore] = useState(false) // loading separado para não desmontar o CardGrid
    // baseCards guarda os resultados da pesquisa de texto pura (sem filtros)
    // usado para calcular as opções disponíveis no filtro sem mudar quando os filtros são aplicados
    const [baseCards, setBaseCards] = useState([])

    const [filters, setFilters] = useState({
        colors: [],
        types: [],
        rarities: []
    })

    const { state } = useLocation()

    // hasActiveFilters usado em showResults para saber se há filtros sem texto de pesquisa
    const hasActiveFilters = filters.colors.length > 0 || filters.types.length > 0 || filters.rarities.length > 0

    // available é sempre baseado nos resultados da pesquisa de texto (baseCards)
    // assim as opções não mudam quando o utilizador aplica filtros
    const available = (baseCards.length === 0) ? {
        colors:   ALL_COLORS,
        types:    ALL_TYPES,
        rarities: ALL_RARITIES
    } : {
        colors:   [...new Set(baseCards.flatMap(c => c.colors ?? []))],
        types:    ALL_TYPES.filter(t => baseCards.some(c => c.type_line?.includes(t))),
        rarities: [...new Set(baseCards.map(c => c.rarity))]
    }

    // se vier do CardPage com searchQuery, corre automaticamente a pesquisa de cartas similares
    useEffect(() => {
        if (state?.searchQuery) {
            handleSearch(state.searchQuery)
        }
    }, [state])

    // constrói a query combinando texto e filtros — funciona mesmo sem texto
    const buildQuery = (query, activeFilters) => {
        const parts = []
        if (query.trim()) parts.push(query)
        if (activeFilters.colors.length > 0) {
            // c=BR significa "exatamente preto e vermelho" — a carta tem de ter ambas as cores
            parts.push(`c=${activeFilters.colors.join('')}`)
        }
        if (activeFilters.types.length > 0) {
            parts.push(`(${activeFilters.types.map(t => `t:${t}`).join(' OR ')})`)
        }
        if (activeFilters.rarities.length > 0) {
            parts.push(`(${activeFilters.rarities.map(r => `r:${r}`).join(' OR ')})`)
        }
        
    }

    // runSearch executa a pesquisa com a query construída e atualiza o estado
    // isTextSearch: quando true, guarda os resultados em baseCards para calcular o available
    const runSearch = async (query, activeFilters, isTextSearch = false) => {
        setLoading(true)
        setError(null)
        try {
            const data = await searchCards(buildQuery(query, activeFilters))
            setCards(data.data)
            setHasMore(data.has_more)
            setNextPageUrl(data.next_page ?? null)
            if (isTextSearch) {
                setBaseCards(data.data)
            }
        } catch (err) {
            setError('No cards found. Try a different search!')
            setCards([])
        } finally {
            setLoading(false)
        }
    }

    // loadMore vai buscar a próxima página e adiciona os resultados à lista atual
    // usa loadingMore em vez de loading para não desmontar o CardGrid e perder o scroll
    const loadMore = async () => {
        if (!nextPageUrl) return
        setLoadingMore(true)
        try {
            const data = await getNextPage(nextPageUrl)
            setCards(prev => [...prev, ...data.data])
            setHasMore(data.has_more)
            setNextPageUrl(data.next_page ?? null)
        } catch (err) {
            setError('Could not load more cards.')
        } finally {
            setLoadingMore(false)
        }
    }

    // quando os filtros mudam, pesquisa se houver texto ou filtros ativos
    const handleFilterChange = (newFilters) => {
        setFilters(newFilters)
        const hasFilters = newFilters.colors.length > 0 || newFilters.types.length > 0 || newFilters.rarities.length > 0
        if (lastQuery || hasFilters) {
            runSearch(lastQuery, newFilters)
        }
    }

    // handleSearch é chamado pela SearchBar — passa true para guardar os resultados em baseCards
    const handleSearch = (query) => {
        setLastQuery(query)
        setShowFilter(false)
        setFilters({ colors: [], types: [], rarities: [] })
        runSearch(query, { colors: [], types: [], rarities: [] }, true)
    }

    // handleRandom vai buscar uma carta aleatória e mostra-a na grelha
    const handleRandom = async () => {
        setLoading(true)
        setError(null)
        setFilters({ colors: [], types: [], rarities: [] })
        setBaseCards([])
        setLastQuery('random')
        try {
            const card = await getRandomCard()
            setCards([card])
        } catch (err) {
            setError('Could not fetch a random card.')
            setCards([])
        } finally {
            setLoading(false)
        }
    }

    // resetPage limpa tudo — chamado ao clicar no título ou no botão de clear da search bar
    const resetPage = () => {
        setCards([])
        setBaseCards([])
        setError(null)
        setLastQuery('')
        setFilters({ colors: [], types: [], rarities: [] })
        setShowFilter(false)
        setHasMore(false)
        setNextPageUrl(null)
    }

    const showResults = (lastQuery || hasActiveFilters) && !loading

    return (
        <div className="home">
            <h1 onClick={resetPage} style={{ cursor: 'pointer' }}>MTG Vault</h1>
            <SearchBar onSearch={handleSearch} onClear={resetPage} />
            <button className="random-btn" onClick={handleRandom}>✦ Random Card</button>

            {/* main-layout aparece sempre que o filtro está aberto, há resultados, ou está a carregar */}
            {(showFilter || showResults || loading) && (
                <div className="main-layout">
                    {showFilter && (
                        <FilterPanel
                            filters={filters}
                            onChange={handleFilterChange}
                            available={available}
                        />
                    )}
                    {/* skeletons enquanto carrega — mostra 4 placeholders */}
                    {loading && (
                        <div className="card-grid">
                            {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
                        </div>
                    )}

                    {showResults && !loading && (
                        cards.length > 0
                            ? <CardGrid cards={cards} hasMore={hasMore} onLoadMore={loadMore} loadingMore={loadingMore} />
                            : (
                                <div className="card-grid no-results">
                                    <p className="no-results-icon">🔍</p>
                                    <p className="no-results-title">No cards found</p>
                                    <p className="no-results-subtitle">{error || `No results for "${lastQuery}". Try a different name or adjust your filters.`}</p>
                                </div>
                            )
                    )}
                </div>
            )}

            <button
                className="toggle-filter-btn"
                onClick={() => setShowFilter(!showFilter)}
            >
                {showFilter ? '✕' : '☰'}
            </button>
        </div>
    )
}

export default Home
