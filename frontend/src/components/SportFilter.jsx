import React from "react";
import "./SportFilter.css";
import { useI18n } from "../context/I18nContext";
import translations from "../i18n/translations";

export default function SportFilter({ active, setActive }) {
    const { lang } = useI18n();
    const t = translations[lang];

    const sports = [
        { id: "football", img: "/images/football.png" },
        { id: "hockey", img: "/images/hockey.png" },
        { id: "basketball", img: "/images/basketball.png" },
        { id: "cybersport", img: "/images/gamepad.png" },
    ];

    return (
        <div className="sport-filter-container">
            <h2 className="sport-filter-title">{t.events}</h2>
            <div className="sport-filter">
                {sports.map((s) => (
                    <button
                        key={s.id}
                        onClick={() => setActive(s.id)}
                        className={`sport-button ${active === s.id ? "active" : ""}`}
                    >
                        <img src={s.img} alt={t.sportsList[s.id]} className="sport-icon" />
                        <span className="sport-label">{t.sportsList[s.id]}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
