// Painel de filtros — cor, tipo e raridade
// Recebe os filtros ativos, uma função para os atualizar, e as opções disponíveis

function FilterPanel({ filters, onChange, available }) {

    // toggle adiciona ou remove um valor do array do filtro correspondente
    const toggle = (category, value) => {
        const current = filters[category]
        const updated = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value]
        onChange({ ...filters, [category]: updated })
    }

    const colors = [
        { value: 'W', label: 'White', hex: '#f9faf4' },
        { value: 'U', label: 'Blue',  hex: '#0e68ab' },
        { value: 'B', label: 'Black', hex: '#150b00' },
        { value: 'R', label: 'Red',   hex: '#d3202a' },
        { value: 'G', label: 'Green', hex: '#00733e' },
    ]

    const types = ['Creature', 'Instant', 'Sorcery', 'Enchantment', 'Artifact', 'Planeswalker', 'Land']

    const rarities = ['Common', 'Uncommon', 'Rare', 'Mythic']

    return (
        <div className="filter-panel">
            {/* ---- Cores ---- */}
            <div className="filter-section">
                <h3>Color</h3>
                <div className="filter-colors">
                    {colors.map(c => {
                        const isAvailable = available.colors.includes(c.value)
                        return (
                            <button
                                key={c.value}
                                className={`color-btn ${filters.colors.includes(c.value) ? 'active' : ''} ${!isAvailable ? 'disabled' : ''}`}
                                style={{ background: c.hex }}
                                onClick={() => isAvailable && toggle('colors', c.value)}
                                title={c.label}
                            />
                        )
                    })}
                </div>
            </div>

            {/* ---- Tipos ---- */}
            <div className="filter-section">
                <h3>Type</h3>
                {types.map(t => {
                    const isAvailable = available.types.includes(t)
                    return (
                        <label key={t} className={`filter-label ${!isAvailable ? 'disabled' : ''}`}>
                            <input
                                type="checkbox"
                                checked={filters.types.includes(t.toLowerCase())}
                                onChange={() => isAvailable && toggle('types', t.toLowerCase())}
                                disabled={!isAvailable}
                            />
                            {t}
                        </label>
                    )
                })}
            </div>

            {/* ---- Raridade ---- */}
            <div className="filter-section">
                <h3>Rarity</h3>
                {rarities.map(r => {
                    const isAvailable = available.rarities.includes(r.toLowerCase())
                    return (
                        <label key={r} className={`filter-label ${!isAvailable ? 'disabled' : ''}`}>
                            <input
                                type="checkbox"
                                checked={filters.rarities.includes(r.toLowerCase())}
                                onChange={() => isAvailable && toggle('rarities', r.toLowerCase())}
                                disabled={!isAvailable}
                            />
                            {r}
                        </label>
                    )
                })}
            </div>
            {/* botão para limpar todos os filtros de uma vez */}
            <button
                className="clear-filters-btn"
                onClick={() => onChange({ colors: [], types: [], rarities: [] })}
            >
                Clear
            </button>
        </div>
    )
}

export default FilterPanel
