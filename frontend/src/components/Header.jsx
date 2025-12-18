import { Link } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import translations from "../i18n/translations";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";
import "./Header.css";

export default function Header() {
    const { lang, setLang } = useI18n();
    // 2. Достаем адрес кошелька (publicKey), чтобы знать, залогинен ли юзер
    const { publicKey } = useWallet();

    return (
        <header className="header">
            <Link to="/" className="logo">
                <img src="/images/logo.png" alt="BetCore" className="logo-icon" />
            </Link>

            <nav>
                <div className="nav-links">
                    <Link to="/">{translations[lang].home}</Link>
                    {/* Показываем профиль только если кошелек подключен */}
                    {publicKey && <Link to="/profile">{translations[lang].profile}</Link>}
                </div>

                <div className="nav-actions">
                    <button className="lang-toggle" onClick={() => setLang(lang === "en" ? "ru" : "en")}>
                        {lang === "en" ? "EN" : "RU"}
                    </button>
                    
                    {/* 3. Заменяем обычный Login на WalletMultiButton */}
                    <div className="wallet-button-container">
                        <WalletMultiButton />
                    </div>
                </div>
            </nav>
        </header>
    );
}