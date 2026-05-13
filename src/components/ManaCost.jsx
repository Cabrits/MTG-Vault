// ManaCost — converte uma string de mana como {2}{B} em ícones SVG do Scryfall
// Scryfall disponibiliza os símbolos em: https://svgs.scryfall.io/card-symbols/{code}.svg
function ManaCost({ cost }) {
    if (!cost) return null

    // extrai cada símbolo individual — ex: "{2}{B}{B}" → ["{2}", "{B}", "{B}"]
    const symbols = cost.match(/\{[^}]+\}/g) || []

    return (
        <span className="mana-cost">
            {symbols.map((sym, i) => {
                // remove as chavetas para obter o código — ex: "{B}" → "B"
                const code = sym.replace(/[{}]/g, '')
                return (
                    <img
                        key={i}
                        src={`https://svgs.scryfall.io/card-symbols/${code}.svg`}
                        alt={sym}
                        className="mana-symbol"
                    />
                )
            })}
        </span>
    )
}

export default ManaCost
