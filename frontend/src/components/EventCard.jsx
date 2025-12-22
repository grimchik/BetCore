import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import translations from "../i18n/translations";
import "./EventCard.css";

export default function EventCard({ event }) {
    const { lang } = useI18n();
    const navigate = useNavigate();

    const goToBet = (e, type) => {
        e.stopPropagation();
        e.preventDefault();
        navigate(`/bet/${event.id}?type=${type}`);
    };

    // ✅ КЛЮЧЕВОЙ ФИКС
    const odds = event.odds ?? {
        home: event.odds_team_a_win,
        draw: event.odds_draw,
        away: event.odds_team_b_win,
    };

    return (
        <Link to={`/event/${event.id}`} className="event-card">

            <div className="event-info">
                <div className="event-time-venue">
                    {event.time} • {event.venue}
                </div>

                <div className="event-teams">
                    {event.teams_events_team_aToteams?.name}
                    <span> vs </span>
                    {event.teams_events_team_bToteams?.name}
                </div>
            </div>

            {/* 🔽 ВТОРОЙ БЛОК — теперь БЕЗ ПАДЕНИЯ */}
            <div className="odds-container">

                <div className="odds-box" onClick={(e) => goToBet(e, "home")}>
                    <div className="odds-value">{odds.home}</div>
                    <div className="odds-label">{translations[lang].homeWin}</div>
                </div>

                {Number(odds.draw) > 0 && (
                    <div className="odds-box" onClick={(e) => goToBet(e, "draw")}>
                        <div className="odds-value">{odds.draw}</div>
                        <div className="odds-label">{translations[lang].draw}</div>
                    </div>
                )}

                <div className="odds-box" onClick={(e) => goToBet(e, "away")}>
                    <div className="odds-value">{odds.away}</div>
                    <div className="odds-label">{translations[lang].awayWin}</div>
                </div>

            </div>
        </Link>
    );
}
