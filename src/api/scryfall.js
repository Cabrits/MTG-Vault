// Ficheiro responsável por todas as chamadas à API do Scryfall
// Cada função é exportada para poder ser usada noutros ficheiros
import axios from 'axios'

// URL base da API — usado em todas as chamadas para não repetir o endereço
const BASE_URL = 'https://api.scryfall.com'

// Pesquisa cartas por qualquer query (texto + filtros já construídos)
// Scryfall devolve um objeto com data[] contendo as cartas encontradas
export const searchCards = async (query) => {
    const response = await axios.get(`${BASE_URL}/cards/search`, {
        params: { q: query } // ?q=query na URL
    })
    return response.data
}

// Vai buscar uma carta pelo nome — usa "fuzzy" para aceitar nomes aproximados
// Ex: "lighning bolt" ainda encontra "Lightning Bolt"
export const getCardByName = async (name) => {
    const response = await axios.get(`${BASE_URL}/cards/named`, {
        params: { fuzzy: name }
    })
    return response.data
}

// Devolve uma carta completamente aleatória da base de dados do Scryfall
export const getRandomCard = async () => {
    const response = await axios.get(`${BASE_URL}/cards/random`)
    return response.data
}

// Vai buscar todas as versões (prints) de uma carta
// Recebe o URL já fornecido pelo Scryfall em cada carta (prints_search_uri)
export const getCardPrints = async (printsSearchUri) => {
    const response = await axios.get(printsSearchUri)
    return response.data
}

// Vai buscar a próxima página de resultados usando o URL devolvido pelo Scryfall
export const getNextPage = async (nextPageUrl) => {
    const response = await axios.get(nextPageUrl)
    return response.data
}

// cache de ícones de set — evita chamadas repetidas para o mesmo set
const setIconCache = {}

// Vai buscar o ícone SVG de um set pelo código (ex: "lea", "mh2")
// Guarda em cache para não repetir o mesmo pedido
export const getSetIconUri = async (setCode) => {
    if (setIconCache[setCode]) return setIconCache[setCode]
    const response = await axios.get(`${BASE_URL}/sets/${setCode}`)
    setIconCache[setCode] = response.data.icon_svg_uri
    return setIconCache[setCode]
}
