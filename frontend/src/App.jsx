import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { I18nContext } from "./context/I18nContext";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import EventPage from "./pages/EventPage";
import ProfilePage from "./pages/ProfilePage";
import BetPage from "./pages/BetPage";

export default function App() {
    const [lang, setLang] = useState("ru");
    return (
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
    );
}
