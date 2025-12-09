import {useParams, useNavigate} from "react-router-dom";
import {mockEvents} from "../data/mockEvents";
import translations from "../i18n/translations";
import {useI18n} from "../context/I18nContext";
import "./EventPage.css";

export default function EventPage() {
    const {id} = useParams();
    const event = mockEvents.find((m) => m.id === id) || mockEvents[0];
    const navigate = useNavigate();
    const {lang} = useI18n();

    const renderForm = (formString) =>
        formString.split("").map((char, index) => (
            <span key={index} className={`form-dot ${char}`}>
                {char}
            </span>
        ));

    const goToBet = (type) => navigate(`/bet/${event.id}?type=${type}`);

    return (
        <div className="event-card">

            <div className="event-info">
                <p className="event-teams">
                    {event.teams[0]} <span>vs</span> {event.teams[1]}
                </p>
                <p className="event-time-venue">{event.time} — {event.venue}</p>
                <p className="event-time-venue">Referee: {event.referee}</p>
            </div>

            <div className="odds-container">

                <div className="odds-box" onClick={() => goToBet("home")}>
                    <span className="odds-value">{event.odds.home}</span>
                    <span className="odds-label">Home</span>
                </div>

                {event.odds.draw !== 0 && (
                    <div className="odds-box" onClick={() => goToBet("draw")}>
                        <span className="odds-value">{event.odds.draw}</span>
                        <span className="odds-label">Draw</span>
                    </div>
                )}

                <div className="odds-box" onClick={() => goToBet("away")}>
                    <span className="odds-value">{event.odds.away}</span>
                    <span className="odds-label">Away</span>
                </div>

            </div>

            <div className="details-grid">
                <div>
                    <p className="odds-label">Head-to-head:</p>
                    <p className="odds-value">5 matches: 2W - 2D - 1L</p>
                    <p className="odds-value">5 matches: 1W - 2D - 2L</p>
                </div>

                <div>
                    <p className="odds-label">Form:</p>
                    <p className="form-row">{event.teams[0]}: {renderForm("WWDLW")}</p>
                    <p className="form-row">{event.teams[1]}: {renderForm("LWDWW")}</p>
                </div>
            </div>

        </div>
    );
}
