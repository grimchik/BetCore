import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import "./EventPage.css";

export default function EventPage() {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { lang } = useI18n();

    useEffect(() => {
        // Используем правильный путь к контроллеру betCore
        fetch(`http://localhost:3000/api/v1/betCore/events/${id}`)
            .then((res) => {
                if (!res.ok) throw new Error("Event not found");
                return res.json();
            })
            .then((data) => {
                setEvent(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error fetching event:", err);
                setLoading(false);
            });
    }, [id]);

    const goToBet = (type) => {
        if (!event) return;
        // Передаем тип исхода: home, away или draw
        navigate(`/bet/${event.id}?type=${type}`);
    };

    if (loading) return <div className="p-6 text-white">Loading...</div>;
    if (!event) return <div className="p-6 text-white">Event not found</div>;

    // Подготавливаем названия команд (берём из связей Prisma)
    const teamA = event.teams_events_team_aToteams?.name || "Team A";
    const teamB = event.teams_events_team_bToteams?.name || "Team B";

    return (
        <div className="event-card-container p-6">
            <div className="event-card">
                <div className="event-info">
                    <p className="event-teams">
                        {teamA} <span>vs</span> {teamB}
                    </p>
                    <p className="event-time-venue">
                        {event.start_date ? new Date(event.start_date).toLocaleString() : "TBD"} — {event.league}
                    </p>
                    <p className="event-status-label">Status: {event.status}</p>
                </div>

                <div className="odds-container">
                    {/* Кнопка на Победу Команды А */}
                    <div className="odds-box" onClick={() => goToBet("home")}>
                        <span className="odds-value">
                            {Number(event.odds_team_a_win || 0).toFixed(2)}
                        </span>
                        <span className="odds-label">{teamA}</span>
                    </div>

                    {/* Кнопка на Ничью (если коэффициент не 0) */}
                    {Number(event.odds_draw) > 0 && (
                        <div className="odds-box" onClick={() => goToBet("draw")}>
                            <span className="odds-value">
                                {Number(event.odds_draw).toFixed(2)}
                            </span>
                            <span className="odds-label">Draw</span>
                        </div>
                    )}

                    {/* Кнопка на Победу Команды Б */}
                    <div className="odds-box" onClick={() => goToBet("away")}>
                        <span className="odds-value">
                            {Number(event.odds_team_b_win || 0).toFixed(2)}
                        </span>
                        <span className="odds-label">{teamB}</span>
                    </div>
                </div>

                <div className="details-grid">
                    <div>
                        <p className="odds-label">League Info:</p>
                        <p className="odds-value">{event.league}</p>
                    </div>
                    <div>
                        <p className="odds-label">Sport Type:</p>
                        <p className="odds-value">
                            {event.teams_events_team_aToteams?.sport_type || "N/A"}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}