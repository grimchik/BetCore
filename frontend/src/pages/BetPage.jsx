import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useConnection, useWallet } from "@solana/wallet-adapter-react"; // Хуки кошелька
import { Program, AnchorProvider, web3, BN } from "@coral-xyz/anchor"; // Anchor
import { getAssociatedTokenAddress } from "@solana/spl-token"; // Токены

import translations from "../i18n/translations";
import { useI18n } from "../context/I18nContext";
import "./BetPage.css";

// ИМПОРТИРУЙ СВОЙ IDL (JSON файл контракта)
// Если файл называется иначе, поправь путь
const idlPath = path.resolve(
  process.cwd(),
  "bet_core_program/target/idl/bet_core_program.json"
);


const idl = require(idlPath);

// --- КОНФИГУРАЦИЯ БЛОКЧЕЙНА ---
const PROGRAM_ID = new web3.PublicKey("AEdN6BmvbcE9gNi3apWX1EQjMBe8K1qccdRC79aZ5K61");

// !!! ВАЖНО: Вставь сюда адреса, которые ты использовал при инициализации контракта
const MINT_ADDRESS = new web3.PublicKey("So11111111111111111111111111111111111111112"); // Например, WSOL
const VAULT_ADDRESS = new web3.PublicKey("Agu1akuBBYGbcLSuMAMiK8DhuaFtMHakpU5pNGpchr1N"); 

export default function BetPage() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const { lang } = useI18n();
    const navigate = useNavigate();

    // Хуки Solana
    const { connection } = useConnection();
    const wallet = useWallet();

    const [event, setEvent] = useState(null);
    const initialOutcome = searchParams.get("type") || "home";
    const [stake, setStake] = useState("");
    const [selectedOutcome, setSelectedOutcome] = useState(initialOutcome);
    const [isLoading, setIsLoading] = useState(false); // Чтобы блокировать кнопку во время транзакции

    useEffect(() => {
        // Получаем данные события с твоего API
        fetch(`http://localhost:3000/api/v1/betCore/bets/event/${id}/odds`)
            .then(res => res.json())
            .then(data => {
                // Преобразуем данные бекенда в удобный формат для UI, если нужно
                // Предполагаем, что API возвращает структуру, совместимую с UI
                // Если API возвращает поля odds_team_a_win, смапим их:
                const formattedEvent = {
                    id: data.id,
                    teams: [
                        data.teams_events_team_aToteams?.name || "Team A", 
                        data.teams_events_team_bToteams?.name || "Team B"
                    ],
                    odds: {
                        home: data.odds_team_a_win,
                        draw: data.odds_draw,
                        away: data.odds_team_b_win
                    }
                };
                setEvent(formattedEvent);
            })
            .catch(err => console.error(err));
    }, [id]);

    if (!event) return <div className="p-6">Loading...</div>;

    // Вычисляем текущий кэф для выбранного исхода
    const currentOdds = event.odds[selectedOutcome] || 1;
    const potentialWin = (Number(stake || 0) * currentOdds).toFixed(2);

    const confirmBet = async () => {
        // 1. Проверки на стороне клиента
        if (!stake || Number(stake) <= 0) return;
        if (!wallet.connected || !wallet.publicKey) {
            alert("Пожалуйста, подключите кошелек!");
            return;
        }

        setIsLoading(true);

        try {
            // 2. Настройка Anchor
            const provider = new AnchorProvider(connection, wallet, {
                preflightCommitment: "processed",
            });
            const program = new Program(idl, PROGRAM_ID, provider);

            // 3. Подготовка данных
            // Генерируем новый аккаунт для самой ставки (как требует контракт init bet)
            const betKeypair = web3.Keypair.generate();
            
            // Находим токен-аккаунт пользователя (откуда списывать деньги)
            const userTokenAccount = await getAssociatedTokenAddress(
                MINT_ADDRESS,
                wallet.publicKey
            );

            // Конвертация суммы в Lamports (для SOL это 9 знаков)
            const amountInLamports = new BN(parseFloat(stake) * 1_000_000_000);
            
            // Конвертация ID и Кэфа в BN
            const eventIdBn = new BN(id);
            // Кэф часто хранят как целое число (x100), зависит от твоего контракта.
            // Если в контракте odds: u64, то передаем как есть или умножаем для точности.
            // Допустим, контракт ждет просто число.
            const oddsBn = new BN(Math.floor(currentOdds * 100)); 

            // Маппинг исхода для БД
            let outcomeString = "DRAW";
            if (selectedOutcome === "home") outcomeString = "TEAM_A_WIN";
            if (selectedOutcome === "away") outcomeString = "TEAM_B_WIN";

            console.log("Sending transaction...");

            // 4. ВЫЗОВ СМАРТ-КОНТРАКТА
            const txSignature = await program.methods
                .placeBet(
                    amountInLamports,
                    eventIdBn,
                    oddsBn
                )
                .accounts({
                    user: wallet.publicKey,
                    userToken: userTokenAccount,
                    vault: VAULT_ADDRESS,
                    bet: betKeypair.publicKey, // Новый аккаунт
                    tokenProgram: web3.TOKEN_PROGRAM_ID,
                    systemProgram: web3.SystemProgram.programId,
                })
                .signers([betKeypair]) // Аккаунт ставки должен подписаться при создании
                .rpc();

            console.log("Transaction confirmed:", txSignature);

            // 5. ОТПРАВКА НА БЭКЕНД (Синхронизация)
            // Мы отправляем signature, чтобы бек знал, что оплата прошла
            const body = {
                eventId: event.id,
                outcome: outcomeString,
                amount: Number(stake),
                signature: txSignature, // <--- Самое важное!
                odds: currentOdds
            };

            await fetch(`http://localhost:3000/api/v1/betCore/bets/create/${wallet.publicKey.toString()}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });

            alert("Ставка успешно сделана!");
            navigate("/profile");

        } catch (err) {
            console.error("Ошибка при ставке:", err);
            alert("Ошибка: " + (err.message || "Не удалось сделать ставку"));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bet-page">
            <div className="bet-card">
                <div className="bet-event-teams">
                    {event.teams[0]} <span>vs</span> {event.teams[1]}
                </div>

                <div className="bet-odds-row">
                    <div
                        className={`bet-odds-btn ${selectedOutcome === "home" ? "selected" : ""}`}
                        onClick={() => setSelectedOutcome("home")}
                    >
                        {event.teams[0]} {event.odds.home}
                    </div>

                    {event.odds.draw !== 0 && (
                        <div
                            className={`bet-odds-btn ${selectedOutcome === "draw" ? "selected" : ""}`}
                            onClick={() => setSelectedOutcome("draw")}
                        >
                            {translations[lang].draw} {event.odds.draw}
                        </div>
                    )}

                    <div
                        className={`bet-odds-btn ${selectedOutcome === "away" ? "selected" : ""}`}
                        onClick={() => setSelectedOutcome("away")}
                    >
                        {event.teams[1]} {event.odds.away}
                    </div>
                </div>
            </div>

            <div className="bet-card">
                <label className="bet-label">{translations[lang].stake}</label>
                <input
                    type="text"
                    value={stake}
                    onChange={(e) => {
                        // Твоя логика валидации сохранена полностью
                        let value = e.target.value.replace(",", ".");
                        if (!/^\d*\.?\d*$/.test(value)) return;
                        if ((value.match(/\./g) || []).length > 1) return;
                        if (value.includes(".")) {
                            const [_, decPart] = value.split(".");
                            if (decPart.length > 2) return;
                        }
                        if (value.startsWith("0") && value.length > 1 && !value.startsWith("0.")) {
                            value = value.replace(/^0+/, "");
                        }
                        if (value !== "" && !value.endsWith(".")) {
                            let num = Number(value);
                            if (num > 100) value = "100";
                            if (num < 0) value = "0";
                        }
                        setStake(value);
                    }}
                    className="bet-input"
                    inputMode="decimal"
                    placeholder="0.00 - 100.00"
                    disabled={isLoading} 
                />
            </div>

            <div className="bet-card bet-confirm-row">
                <div className="bet-potential">
                    {translations[lang].potentialWin}:{" "}
                    <span className="bet-potential-value">{potentialWin}</span>
                </div>

                <button 
                    className="bet-confirm-btn" 
                    onClick={confirmBet}
                    disabled={isLoading || !stake || Number(stake) <= 0}
                    style={{ opacity: isLoading ? 0.7 : 1 }}
                >
                    {isLoading ? "Обработка..." : translations[lang].confirm}
                </button>
            </div>
        </div>
    );
}