// Modal que mostra todas as artes alternativas da carta
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCardPrints } from '../api/scryfall'

function CardModal({ card, onClose }) {
    const [prints, setPrints] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    // vai buscar todas as prints quando o modal abre
    useEffect(() => {
        const fetchPrints = async () => {
            try {
                const data = await getCardPrints(card.prints_search_uri)
                setPrints(data.data)
            } catch (err) {
                console.error('Erro ao buscar prints', err)
            } finally {
                setLoading(false)
            }
        }
        fetchPrints()
    }, [card])

    // funciona para cartas normais e double faced
    const getImage = (print) => {
        return print.image_uris?.normal ?? print.card_faces?.[0]?.image_uris?.normal
    }

    // ao clicar numa print, fecha o modal e navega para a página dessa print
    const handlePrintClick = (print) => {
        onClose()
        navigate(`/card/${print.id}`, { state: { card: print } })
    }

    // preenche até à linha completa mais próxima, com mínimo de 2 linhas (10 slots)
    const minSlots = Math.max(10, Math.ceil(prints.length / 5) * 5)
    const placeholderCount = minSlots - prints.length

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>✕</button>

                {loading ? (
                    <p>Loading prints...</p>
                ) : (
                    <div className="modal-prints-grid">
                        {prints.map(print => (
                            <img
                                key={print.id}
                                src={getImage(print)}
                                alt={print.set_name}
                                className="modal-print-thumb"
                                onClick={() => handlePrintClick(print)}
                            />
                        ))}
                        {[...Array(placeholderCount)].map((_, i) => (
                            <div key={`ph-${i}`} className="modal-print-placeholder" />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default CardModal