import { Link } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import translations from "../i18n/translations";
import "./Header.css";

export default function Header() {
    const { lang, setLang } = useI18n();
    return (
        <header className="header">
            <Link to="/" className="logo">
                <img src="/images/logo.png" alt="BetCore" className="logo-icon" />
            </Link>

            <nav>
                <div className="nav-links">
                    <Link to="/">{translations[lang].home}</Link>
                    <Link to="/profile">{translations[lang].settings}</Link>
                </div>

                <div className="nav-actions">
                    <button className="lang-toggle" onClick={() => setLang(lang === "en" ? "ru" : "en")}>
                        {lang === "en" ? "EN" : "RU"}
                    </button>
                    <Link to="/login" className="login">Login</Link>
                </div>
            </nav>
        </header>
    );
}
