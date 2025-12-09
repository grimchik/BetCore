import { useState } from "react";
import { useParams } from "react-router-dom";
import { mockEvents } from "../data/mockEvents";
import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";
import "./BetPage.css";

export default function BetPage() {
    const { id } = useParams();
    const { lang } = useI18n();

    const event = mockEvents.find((m) => m.id === id) || mockEvents[0];

    const [stake, setStake] = useState(0);
    const [selectedOutcome, setSelectedOutcome] = useState("home");

    const potentialWin = (stake * (event.odds[selectedOutcome] || 1)).toFixed(2);

    return (
        <div className="bet-page">

            <div className="bet-card">
                <div className="bet-event-teams">
                    {event.teams[0]} <span>vs</span> {event.teams[1]}
                </div>

                <div className="bet-odds-row">
                    <div
                        className={`bet-odds-btn ${selectedOutcome === "home" ? "selected" : ""}`}
                        onClick={() => setSelectedOutcome("home")}
                    >
                        {event.teams[0]} {event.odds.home}
                    </div>

                    <div
                        className={`bet-odds-btn ${selectedOutcome === "draw" ? "selected" : ""}`}
                        onClick={() => setSelectedOutcome("draw")}
                    >
                        {translations[lang].draw} {event.odds.draw}
                    </div>

                    <div
                        className={`bet-odds-btn ${selectedOutcome === "away" ? "selected" : ""}`}
                        onClick={() => setSelectedOutcome("away")}
                    >
                        {event.teams[1]} {event.odds.away}
                    </div>
                </div>
            </div>

            <div className="bet-card">
                <label className="bet-label">{translations[lang].stake}</label>
                <input
                    type="number"
                    value={stake}
                    onChange={(e) => setStake(Number(e.target.value))}
                    className="bet-input"
                />
            </div>

            <div className="bet-card bet-confirm-row">
                <div className="bet-potential">
                    {translations[lang].potentialWin}:{" "}
                    <span className="bet-potential-value">{potentialWin}</span>
                </div>

                <button className="bet-confirm-btn">
                    {translations[lang].confirm}
                </button>
            </div>

            <div className="bet-card bet-info">
                ⚠️ Minimum: 1, Maximum: 10000
            </div>
        </div>
    );
}
