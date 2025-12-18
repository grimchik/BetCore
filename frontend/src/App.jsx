import React, { useState, useMemo } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { I18nContext } from "./context/I18nContext";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import EventPage from "./pages/EventPage";
import ProfilePage from "./pages/ProfilePage";
import BetPage from "./pages/BetPage";

// Импорты для Solana
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';

// Стили для модального окна выбора кошелька (без них будет просто белый список)
import '@solana/wallet-adapter-react-ui/styles.css';

export default function App() {
    const [lang, setLang] = useState("ru");

    // Адрес твоего локального валидатора (solana-test-validator)
    const endpoint = "http://127.0.0.1:8899";

    // Инициализируем список кошельков. 
    // useMemo нужен, чтобы адаптер не перезагружался при каждой смене языка (state lang)
    const wallets = useMemo(
        () => [new PhantomWalletAdapter()],
        []
    );

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    <I18nContext.Provider value={{ lang, setLang }}>
                        <div className="min-h-screen bg-black text-white">
                            <Router>
                                <Header />
                                <main className="max-w-6xl mx-auto">
                                    <Routes>
                                        <Route path="/" element={<HomePage />} />
                                        <Route path="/event/:id" element={<EventPage />} />
                                        <Route path="/profile" element={<ProfilePage />} />
                                        <Route path="/bet/:id" element={<BetPage />} />
                                    </Routes>
                                </main>
                            </Router>
                        </div>
                    </I18nContext.Provider>
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
}