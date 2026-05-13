// CardItem — representa uma carta individual na lista principal
// Clicar na imagem navega diretamente para a CardPage
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSetIconUri } from '../api/scryfall'
import ManaCost from './ManaCost'

function CardItem({ card }) {
    const navigate = useNavigate()

    // faceIndex controla qual face está visível: 0 = frente, 1 = verso
    const [faceIndex, setFaceIndex] = useState(0)

    // setIcon guarda o URL do ícone SVG do set
    const [setIcon, setSetIcon] = useState(null)

    // vai buscar o ícone do set quando o componente monta
    useEffect(() => {
        getSetIconUri(card.set).then(setSetIcon).catch(() => {})
    }, [card.set])

    // verifica se a carta tem duas faces (ex: Werewolves, transforming cards)
    const isDoubleFaced = card.card_faces && card.card_faces.length === 2

    // se for double faced, usa a imagem da face atual; senão usa image_uris diretamente
    const image = isDoubleFaced
        ? card.card_faces[faceIndex].image_uris?.normal
        : card.image_uris?.normal

    // para double faced, a info (nome, mana, texto) muda consoante a face atual
    const name = isDoubleFaced ? card.card_faces[faceIndex].name : card.name
    const manaCost = isDoubleFaced ? card.card_faces[faceIndex].mana_cost : card.mana_cost
    const oracleText = isDoubleFaced ? card.card_faces[faceIndex].oracle_text : card.oracle_text

    // alterna entre face 0 e face 1
    const flipCard = () => {
        setFaceIndex(faceIndex === 0 ? 1 : 0)
    }


    return (
        <div className="card-item">
            {/* card-image-wrapper tem position: relative para o flip-btn ficar por cima da imagem */}
            <div className="card-image-wrapper">
                {image ? (
                    // clicar na imagem navega para a página de detalhe da carta
                    <img src={image} alt={name} onClick={() => navigate(`/card/${card.id}`, { state: { card } })} />
                ) : (
                    // fallback se a carta não tiver imagem
                    <div className="card-no-image" onClick={() => navigate(`/card/${card.id}`, { state: { card } })}>{name}</div>
                )}
                {/* botão de flip só aparece em cartas de duas faces */}
                {isDoubleFaced && (
                    <button className="flip-btn" onClick={flipCard}>↺ Flip</button>
                )}
            </div>

            {/* informação da carta — rola se o texto for longo */}
            <div className="card-info">
                <p className="card-name">{name} <ManaCost cost={manaCost} /></p>
                <p className="card-type">{card.type_line}</p>
                <p className="card-oracle">{oracleText}</p>
                {card.artist && <p className="card-artist">Art by {card.artist}</p>}
                <p className="card-set">
                    {setIcon && <img src={setIcon} alt="" className="set-icon" />}
                    {card.set_name}
                </p>
            </div>
        </div>
    )
}

export default CardItem
