// CardSkeleton — placeholder animado que imita o layout de um CardItem
// mostrado enquanto os resultados estão a carregar
function CardSkeleton() {
    return (
        <div className="card-item">
            {/* placeholder da imagem */}
            <div className="skeleton-image" />

            {/* placeholder das linhas de texto */}
            <div className="card-info">
                <div className="skeleton-line skeleton-name" />
                <div className="skeleton-line skeleton-type" />
                <div className="skeleton-line skeleton-oracle" />
                <div className="skeleton-line skeleton-oracle" />
                <div className="skeleton-line skeleton-oracle short" />
                <div className="skeleton-line skeleton-small" />
                <div className="skeleton-line skeleton-small" />
            </div>
        </div>
    )
}

export default CardSkeleton
