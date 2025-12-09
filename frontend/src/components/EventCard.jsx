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

    return (
        <Link to={`/event/${event.id}`} className="event-card">

            <div className="event-info">
                <div className="event-time-venue">
                    {event.time} • {event.venue}
                </div>

                <div className="event-teams">
                    {event.teams[0]} <span>vs</span> {event.teams[1]}
                    <Link
                        to={`/event/${event.id}`}
                        className="team-stats"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {translations[lang].teamStats}
                        <img src="/images/stats-icon.png" alt="Stats" className="team-stats-icon" />
                    </Link>
                </div>
            </div>

            <div className="odds-container">

                <div
                    className="odds-box"
                    onClick={(e) => goToBet(e, "home")}
                >
                    <div className="odds-value">{event.odds.home}</div>
                    <div className="odds-label">{translations[lang].homeWin}</div>
                </div>

                {event.odds.draw > 0 && (
                    <div
                        className="odds-box"
                        onClick={(e) => goToBet(e, "draw")}
                    >
                        <div className="odds-value">{event.odds.draw}</div>
                        <div className="odds-label">{translations[lang].draw}</div>
                    </div>
                )}

                <div
                    className="odds-box"
                    onClick={(e) => goToBet(e, "away")}
                >
                    <div className="odds-value">{event.odds.away}</div>
                    <div className="odds-label">{translations[lang].awayWin}</div>
                </div>

            </div>
        </Link>
    );
}
