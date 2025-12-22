import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import {
    SystemProgram,
    Transaction,
    PublicKey,
    LAMPORTS_PER_SOL
} from "@solana/web3.js";
import "./BetPage.css";

export default function BetPage() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const { publicKey, connected } = useWallet();
    const { lang } = useI18n();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [stake, setStake] = useState("");
    const initialOutcome = searchParams.get("type") || "home";
    const [selectedOutcome, setSelectedOutcome] = useState(initialOutcome);

    const userId = localStorage.getItem("userId");

    useEffect(() => {
        fetch(`http://localhost:3000/api/v1/betCore/bets/event/${id}/odds`)
            .then(res => res.json())
            .then(data => setEvent(data))
            .catch(() => setEvent(null));
    }, [id]);

    if (!event) {
        return <div className="p-6">Loading...</div>;
    }

    const teams = event.teams ?? [
        event.teams_events_team_aToteams?.name ?? "Home",
        event.teams_events_team_bToteams?.name ?? "Away",
    ];

    const odds = event.odds ?? {
        home: Number(event.odds_team_a_win) || 0,
        draw: Number(event.odds_draw) || 0,
        away: Number(event.odds_team_b_win) || 0,
    };

    const currentOdd = odds[selectedOutcome] || 1;
    const potentialWin = (Number(stake || 0) * currentOdd).toFixed(2);

    /* ========================= */

    const confirmBet = async () => {
        if (!stake || Number(stake) <= 0) return;
        if (!connected || !publicKey) {
            alert("Подключите Phantom кошелёк");
            return;
        }

        try {
            // 1. Создаём Solana транзакцию
            const lamports = Math.floor(Number(stake) * LAMPORTS_PER_SOL);

            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: publicKey,
                    toPubkey: new PublicKey("PASTE_BET_WALLET_ADDRESS"),
                    lamports,
                })
            );

            // 2. Отправляем транзакцию через Phantom
            const signature = await sendTransaction(transaction, connection);

            // 3. Ждём подтверждение (важно!)
            await connection.confirmTransaction(signature, "confirmed");

            // 4. Отправляем данные на backend
            const walletAddress = publicKey.toBase58();

            await fetch(
                `http://localhost:3000/api/v1/betCore/bets/create/${walletAddress}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        eventId: event.id,
                        outcome: selectedOutcome,
                        amount: Number(stake),
                        odds: odds[selectedOutcome],
                        signature, 
                    }),
                }
            );

            alert("Bet placed successfully!");
            navigate("/profile");

        } catch (err) {
            console.error(err);
            alert("Transaction failed");
        }
    };

    return (
        <div className="bet-page">
            <div className="bet-card">
                <div className="bet-event-teams">
                    {teams[0]} <span>vs</span> {teams[1]}
                </div>

                <div className="bet-odds-row">
                    <div
                        className={`bet-odds-btn ${selectedOutcome === "home" ? "selected" : ""}`}
                        onClick={() => setSelectedOutcome("home")}
                    >
                        {teams[0]} {odds.home}
                    </div>

                    {odds.draw > 0 && (
                        <div
                            className={`bet-odds-btn ${selectedOutcome === "draw" ? "selected" : ""}`}
                            onClick={() => setSelectedOutcome("draw")}
                        >
                            {translations[lang].draw} {odds.draw}
                        </div>
                    )}

                    <div
                        className={`bet-odds-btn ${selectedOutcome === "away" ? "selected" : ""}`}
                        onClick={() => setSelectedOutcome("away")}
                    >
                        {teams[1]} {odds.away}
                    </div>
                </div>
            </div>

            <div className="bet-card">
                <label className="bet-label">{translations[lang].stake}</label>
                <input
                    type="text"
                    value={stake}
                    onChange={(e) => {
                        let value = e.target.value.replace(",", ".");
                        if (!/^\d*\.?\d*$/.test(value)) return;
                        if ((value.match(/\./g) || []).length > 1) return;
                        if (value.includes(".")) {
                            const [, dec] = value.split(".");
                            if (dec.length > 2) return;
                        }
                        if (value !== "" && Number(value) > 100) value = "100";
                        setStake(value);
                    }}
                    inputMode="decimal"
                    className="bet-input"
                    placeholder="0.00 - 100.00"
                />
            </div>

            <div className="bet-card bet-confirm-row">
                <div className="bet-potential">
                    {translations[lang].potentialWin}:{" "}
                    <span className="bet-potential-value">{potentialWin}</span>
                </div>

                <button className="bet-confirm-btn" onClick={confirmBet}>
                    {translations[lang].confirm}
                </button>
            </div>
        </div>
    );
}
