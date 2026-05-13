// CardGrid — recebe um array de cartas e renderiza um CardItem por cada uma
// hasMore: indica se há mais resultados disponíveis
// onLoadMore: função para carregar a próxima página
import CardItem from './CardItem.jsx'

function CardGrid({ cards, hasMore, onLoadMore, loadingMore }) {
    return (
        <div className="card-grid">
            {cards.map(card => (
                // key é obrigatório em listas React — ajuda o React a identificar
                // quais itens mudaram, foram adicionados ou removidos
                <CardItem key={card.id} card={card} />
            ))}
            {/* botão aparece no fundo da lista quando há mais resultados */}
            {hasMore && (
                <button className="load-more-btn" onClick={onLoadMore} disabled={loadingMore}>
                    {loadingMore ? 'Loading...' : 'Load More'}
                </button>
            )}
        </div>
    )
}

export default CardGrid
