import { useState } from "react";
import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";

export default function ProfilePage() {
    const { lang } = useI18n();
    const [balance, setBalance] = useState(1200);
    const [history, setHistory] = useState([]);

    return (
        <div className="p-6 space-y-6">
            <div className="bg-gray-900 rounded p-4 flex justify-between items-center">
                <div className="text-xl font-bold">{translations[lang].balance}: {balance}</div>
                <button className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded">{translations[lang].deposit}</button>
            </div>

            <div className="bg-gray-900 rounded p-4">
                <h3 className="font-semibold mb-3">{translations[lang].history}</h3>
                <table className="w-full text-left">
                    <thead>
                    <tr className="text-gray-400">
                        <th>Event</th>
                        <th>Amount</th>
                        <th>Status</th>
                    </tr>
                    </thead>
                    <tbody>
                    {history.map((h) => (
                        <tr key={h.id} className="border-t border-gray-700">
                            <td>{h.event}</td>
                            <td>{h.amount}</td>
                            <td className={h.status === 'won' ? 'text-green-400' : 'text-red-400'}>{h.status}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            <div className="bg-gray-900 rounded p-4">
                <h3 className="font-semibold mb-3">{translations[lang].settings}</h3>
                <div className="space-y-2">
                    <button className="px-4 py-2 bg-gray-800 text-white rounded w-full">Change password</button>
                    <button className="px-4 py-2 bg-gray-800 text-white rounded w-full">Notifications</button>
                    <button className="px-4 py-2 bg-gray-800 text-white rounded w-full">Language: {lang.toUpperCase()}</button>
                </div>
            </div>
        </div>
    );
}
