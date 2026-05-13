// Página de detalhe de uma carta específica
// Recebe os dados da carta via React Router state
import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getSetIconUri } from '../api/scryfall'
import ManaCost from '../components/ManaCost'
import CardModal from '../components/CardModal'

function CardPage() {
    const { state } = useLocation() // vai buscar os dados passados pelo navigate
    const navigate = useNavigate()
    const card = state?.card

    const [faceIndex, setFaceIndex] = useState(0) // 0 = frente, 1 = verso
    const [setIcon, setSetIcon] = useState(null)
    const [showModal, setShowModal] = useState(false) // controla o modal de artes alternativas

    useEffect(() => {
        if (card?.set) getSetIconUri(card.set).then(setSetIcon).catch(() => {})
    }, [card?.set])

    const isDoubleFaced = card?.card_faces && card.card_faces.length === 2

    // se for double faced usa a face atual, senão usa os campos normais
    const image = isDoubleFaced
        ? card.card_faces[faceIndex].image_uris?.normal
        : card?.image_uris?.normal

    const name = isDoubleFaced ? card.card_faces[faceIndex].name : card?.name
    const manaCost = isDoubleFaced ? card.card_faces[faceIndex].mana_cost : card?.mana_cost
    const oracleText = isDoubleFaced ? card.card_faces[faceIndex].oracle_text : card?.oracle_text

    const flipCard = () => {
        setFaceIndex(faceIndex === 0 ? 1 : 0)
    }

    // constrói uma query Scryfall baseada no efeito da carta
    // extrai a frase-chave do oracle text ignorando quantidades numéricas
    const buildSimilarQuery = () => {
        const oracle = card.oracle_text ?? card.card_faces?.[0]?.oracle_text ?? ''

        // pega na primeira frase/linha do oracle text
        const firstSentence = oracle.split(/[.\n]/)[0].trim()

        const cleaned = firstSentence
            .replace(/\{[^}]+\}/g, '') // remove símbolos de mana como {B}, {2}
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase()

        // divide em torno dos números e pega na parte depois do último número
        // ex: "deal 3 damage to any target" → "damage to any target"
        const parts = cleaned.split(/\b\d+\b/)
        const afterNumber = parts[parts.length - 1].trim()

        // usa a parte após o número se for longa o suficiente, senão usa a frase toda
        const phrase = afterNumber.length >= 10 ? afterNumber : cleaned

        // remove palavras iniciais genéricas que não ajudam a pesquisa
        const keyPhrase = phrase
            .replace(/^(deal|deals|add|adds|put|puts|a|an|the)\s+/i, '')
            .trim()

        if (keyPhrase.split(' ').filter(Boolean).length >= 2) {
            return `o:"${keyPhrase}" -!"${card.name}"`
        }

        // fallback: tipo principal + cor
        const mainType = card.type_line?.split('—')[0].trim().split(' ').pop()
        const colors = card.colors ?? card.card_faces?.[0]?.colors ?? []
        const fallbackParts = []
        if (mainType) fallbackParts.push(`t:${mainType.toLowerCase()}`)
        if (colors.length > 0) fallbackParts.push(`c:${colors.join('')}`)
        fallbackParts.push(`-!"${card.name}"`)
        return fallbackParts.join(' ')
    }

    // navega para o Home e dispara a pesquisa de cartas similares
    const handleSimilar = () => {
        navigate('/', { state: { searchQuery: buildSimilarQuery() } })
    }

    if (!card) {
        return <p>Carta não encontrada.</p>
    }

    return (
        <div className="card-page">
            {/* imagem de fundo desfocada — usa a mesma imagem da carta */}
            {image && (
                <div
                    className="card-page-bg"
                    style={{ backgroundImage: `url(${image})` }}
                />
            )}

            {/* volta para home e passa a carta original para reabrir o modal */}
            <div className="card-page-actions">
                <button className="back-btn" onClick={() => navigate('/')}>← Back</button>
                <button className="similar-btn" onClick={handleSimilar}>Similar Cards</button>
            </div>
            <div className="card-page-content">
                {/* wrapper com position relative para o botão de flip ficar por cima da imagem */}
                <div className="card-image-wrapper">
                    {/* clicar na imagem abre o modal com todas as artes alternativas */}
                    <img src={image} alt={name} className="card-page-image" onClick={() => setShowModal(true)} style={{ cursor: 'pointer' }} />
                    {isDoubleFaced && (
                        <button className="flip-btn" onClick={flipCard}>↺ Flip</button>
                    )}
                </div>
                <div className="card-info">
                    <p className="card-name">{name} <ManaCost cost={manaCost} /></p>
                    <p className="card-type">{card.type_line}</p>
                    <p className="card-oracle">{oracleText}</p>
                    {card.artist && <p className="card-artist">Art by {card.artist}</p>}
                    <p className="card-set">
                        {setIcon && <img src={setIcon} alt="" className="set-icon" />}
                        {card.set_name}
                    </p>
                    {/* preços do Cardmarket — eur para normal, eur_foil para foil */}
                    {(card.prices?.eur || card.prices?.eur_foil) && (
                        <div className="card-prices">
                            {card.prices.eur && (
                                <span className="price-tag">€{card.prices.eur}</span>
                            )}
                            {card.prices.eur_foil && (
                                <span className="price-tag foil">✨ €{card.prices.eur_foil}</span>
                            )}
                        </div>
                    )}
                </div>
            </div>
            {/* modal de artes alternativas — abre ao clicar na imagem */}
            {showModal && (
                <CardModal card={card} onClose={() => setShowModal(false)} />
            )}
        </div>
    )
}

export default CardPage
