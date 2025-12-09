import { useState } from "react";
import { mockEvents } from "../data/mockEvents";
import EventCard from "../components/EventCard";
import SportFilter from "../components/SportFilter";
import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";


export default function HomePage() {
    const [filter, setFilter] = useState(null);
    const { lang } = useI18n();
    const events = mockEvents.filter((e) => (filter ? e.sport === filter : true));


    return (
        <div className="p-6">
            <SportFilter active={filter} setActive={(s) => setFilter(s === filter ? null : s)} />


            <div className="events-list">
                {events.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
        </div>
    );
}
