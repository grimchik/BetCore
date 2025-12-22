import { useState, useEffect } from "react";
import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";
import "./ProfilePage.css";

export default function ProfilePage() {
    const { lang } = useI18n();

    const userId = localStorage.getItem("userId");

    const [balance, setBalance] = useState(0);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        if (!userId) return;

        fetch(`http://localhost:3000/api/v1/betCore/profile/${userId}/balance`)
            .then(res => res.json())
            .then(data => setBalance(data.balance));

        fetch(`http://localhost:3000/api/v1/betCore/profile/${userId}/bets`)
            .then(res => res.json())
            .then(data => setHistory(data));
    }, [userId]);

    return (
        <div className="profile-page">
            <div className="profile-card">
                <div className="profile-info">
                    <div className="profile-balance">
                        {translations[lang].balance}: {balance}
                    </div>
                </div>
                <div className="profile-buttons">
                    <button className="profile-deposit-btn">
                        {translations[lang].deposit}
                    </button>
                    <button className="profile-withdraw-btn">
                        {translations[lang].withdraw}
                    </button>
                </div>
            </div>

            <div className="profile-card">
                <h3 className="history-title">
                    {translations[lang].history}
                </h3>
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
                    {history.map(h => (
                        <tr key={h.id} className="history-row">
                            <td>{h.event}</td>
                            <td>{h.bet}</td>
                            <td>{h.amount}</td>
                            <td className={
                                h.status === "won" ? "status-won" :
                                    h.status === "lost" ? "status-lost" :
                                        "status-pending"
                            }>
                                {h.status === "won"
                                    ? translations[lang].won
                                    : h.status === "lost"
                                        ? translations[lang].lost
                                        : translations[lang].pending}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
