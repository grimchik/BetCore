import { useState } from "react";
import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";
import "./ProfilePage.css";

export default function ProfilePage() {
    const { lang } = useI18n();
    const [balance, setBalance] = useState(1200);
    const [username, setUsername] = useState("User123");
    const [history, setHistory] = useState([
        { id: 1, event: "Team A vs Team B", bet: "Home Win", amount: 100, status: "won" },
        { id: 2, event: "Team C vs Team D", bet: "Draw", amount: 50, status: "lost" },
        { id: 3, event: "Team E vs Team F", bet: "Away Win", amount: 75, status: "pending" },
    ]);

    return (
        <div className="profile-page">
            <div className="profile-card">
                <div className="profile-info">
                    <div className="profile-name">{translations[lang].username}: {username}</div>
                    <div className="profile-balance">{translations[lang].balance}: {balance}</div>
                </div>
                <div className="profile-buttons">
                    <button className="profile-deposit-btn">{translations[lang].deposit}</button>
                    <button className="profile-withdraw-btn">{translations[lang].withdraw}</button>
                </div>
            </div>

            <div className="profile-card">
                <h3 className="history-title">{translations[lang].history}</h3>
                <table className="history-table">
                    <thead>
                    <tr>
                        <th>Event</th>
                        <th>Bet</th>
                        <th>Amount</th>
                        <th>Status</th>
                    </tr>
                    </thead>
                    <tbody>
                    {history.map((h) => (
                        <tr key={h.id} className="history-row">
                            <td>{h.event}</td>
                            <td>{h.bet}</td>
                            <td>{h.amount}</td>
                            <td className={
                                h.status === "won" ? "status-won" :
                                    h.status === "lost" ? "status-lost" :
                                        "status-pending"
                            }>
                                {h.status === "won" ? translations[lang].won :
                                    h.status === "lost" ? translations[lang].lost :
                                        translations[lang].pending}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
