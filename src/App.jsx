// Componente raiz da aplicação — define as rotas disponíveis
// BrowserRouter: ativa a navegação por URL no browser
// Routes: contentor de todas as rotas
// Route: associa um path (URL) a um componente
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import CardPage from './pages/CardPage'

function App() {
    // lê o tema guardado no localStorage — se não existir, começa em 'light'
    // a função dentro do useState só corre uma vez na montagem (lazy initial state)
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')

    // sempre que o tema muda, aplica o atributo no <body> e guarda no localStorage
    // o CSS usa [data-theme="dark"] para aplicar as variáveis de cor noturnas
    useEffect(() => {
        document.body.setAttribute('data-theme', theme)
        localStorage.setItem('theme', theme)
    }, [theme])

    const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light')

    return (
        <BrowserRouter>
            {/* botão fixo no canto inferior direito — visível em todas as páginas */}
            <button className="theme-toggle-btn" onClick={toggleTheme}>
                <span style={{ display: 'inline-block', transform: theme === 'light' ? 'rotate(135deg)' : 'none' }}>
                    {theme === 'light' ? '☽' : '☀'}
                </span>
            </button>
            <Routes>
                {/* Página principal — pesquisa e lista de cartas */}
                <Route path="/" element={<Home />} />
                {/* Página de detalhe — abre quando se clica numa print no modal */}
                <Route path="/card/:id" element={<CardPage />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
