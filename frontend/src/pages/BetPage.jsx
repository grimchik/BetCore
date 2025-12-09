import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { mockEvents } from "../data/mockEvents";
import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";
import "./BetPage.css";

export default function BetPage() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const { lang } = useI18n();

    const event = mockEvents.find((m) => m.id === id) || mockEvents[0];

    const initialOutcome = searchParams.get("type") || "home";

    const [stake, setStake] = useState(0);
    const [selectedOutcome, setSelectedOutcome] = useState(initialOutcome);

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

                    {event.odds.draw !== 0 && (
                        <div
                            className={`bet-odds-btn ${selectedOutcome === "draw" ? "selected" : ""}`}
                            onClick={() => setSelectedOutcome("draw")}
                        >
                            {translations[lang].draw} {event.odds.draw}
                        </div>
                    )}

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
                    type="text"
                    value={stake}
                    onChange={(e) => {
                        let value = e.target.value;

                        value = value.replace(",", ".");

                        if (!/^\d*\.?\d*$/.test(value)) return;

                        if ((value.match(/\./g) || []).length > 1) return;

                        if (value.includes(".")) {
                            const [intPart, decPart] = value.split(".");
                            if (decPart.length > 2) return;
                        }

                        if (value.startsWith("0") && value.length > 1 && !value.startsWith("0.")) {
                            value = value.replace(/^0+/, "");
                        }

                        if (value !== "" && !value.endsWith(".")) {
                            let num = Number(value);
                            if (num > 100) value = "100";
                            if (num < 0) value = "0";
                        }

                        setStake(value);
                    }}
                    className="bet-input"
                    inputMode="decimal"
                    placeholder="0.00 - 100.00"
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
        </div>
    );
}
