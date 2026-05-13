// Barra de pesquisa — input controlado com botão de submit e botão de clear
// onSearch: chamado quando o utilizador submete a pesquisa
// onClear: chamado quando o utilizador clica no botão de limpar
import { useState } from 'react'

function SearchBar({ onSearch, onClear }) {
    // query guarda o que o utilizador está a escrever em tempo real
    const [query, setQuery] = useState('')

    // handleSubmit é chamado quando o formulário é submetido (Enter ou clique no botão)
    // e.preventDefault() impede o browser de recarregar a página (comportamento padrão de formulários)
    const handleSubmit = (e) => {
        e.preventDefault()
        // trim() remove espaços — evita pesquisas vazias
        if (query.trim()) {
            onSearch(query)
        }
    }

    // handleClear limpa o input e chama onClear para resetar os resultados no Home
    const handleClear = () => {
        setQuery('')
        if (onClear) onClear()
    }

    return (
        <form className="search-form" onSubmit={handleSubmit}>
            {/* wrapper necessário para posicionar o botão de clear dentro do input */}
            <div className="search-input-wrapper">
                <input
                    className="search-input"
                    type="text"
                    placeholder="Search for a card..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                {/* botão de clear só aparece quando há texto no input */}
                {query && (
                    <button type="button" className="clear-btn" onClick={handleClear}>✕</button>
                )}
            </div>
            <button className="search-btn" type="submit">
                <img src="/Union.png" alt="Search" className="search-icon" />
            </button>
        </form>
    )
}

export default SearchBar
