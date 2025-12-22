import { useState, useEffect } from "react";
import EventCard from "../components/EventCard";
import SportFilter from "../components/SportFilter";
import { useI18n } from "../context/I18nContext";

export default function HomePage() {
    const [filter, setFilter] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const { lang } = useI18n();

    useEffect(() => {
        const fetchAllEvents = async () => {
            try {
                const responses = await Promise.allSettled([
                    fetch("http://localhost:3000/api/v1/betCore/events/live"),
                    fetch("http://localhost:3000/api/v1/betCore/events/active")
                ]);

                const data = await Promise.all(
                    responses
                        .filter(r => r.status === "fulfilled" && r.value.ok)
                        .map(r => r.value.json())
                );

                const allEvents = data.flat();

                const formattedData = allEvents
                .filter(event => event !== null && event !== undefined) 
                .map((event, index) => ({
                    ...event,
                    _key: `${event.id}-${index}`,
                    sport: event.teams_events_team_aToteams?.sport_type ?? "Football",
                    team1Name: event.teams_events_team_aToteams?.name ?? "Team A",
                    team2Name: event.teams_events_team_bToteams?.name ?? "Team B"
                }));

                setEvents(formattedData);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchAllEvents();
    }, []);

    const filteredEvents = events.filter(e =>
        filter ? e.sport === filter : true
    );

    if (loading) {
        return <div className="p-6">Loading...</div>;
    }

    return (
        <div className="p-6">
            <SportFilter
                active={filter}
                setActive={s => setFilter(s === filter ? null : s)}
            />

            <div className="events-list">
                {filteredEvents.map(e => (
                    <EventCard key={e._key} event={e} />
                ))}
            </div>

            {filteredEvents.length === 0 && (
                <div className="text-center text-gray-500 mt-4">
                    Событий не найдено
                </div>
            )}
        </div>
    );
}
