import { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

// CS2 Economy Constants
const MAX_PLAYER_MONEY = 16000;
const MAX_TEAM_MONEY = 80000; // 16k * 5
const START_MONEY = 800 * 5; // MR12 Start (Pistol) Total: 4000
const OT_START_MONEY = 10000 * 5;

// Loss Bonus Constants
const LOSS_BONUS_base = 1400;
const LOSS_BONUS_increment = 500;
const LOSS_BONUS_max = 3400; // Counter caps at 5 (1400 + 4*500)
// Note: In CS2, the loss counter reduces by 1 on a win, rather than resetting.
// BUT there are specific rules.
// Simple rule for MVP:
// - Loss increases counter (+1) up to 4 (giving 3400).
// - Win decreases counter (-1) but not below 0.
// - PISTOL ROUND loss is special: 1900. (Handled as special case or override).

// Actually CS2 (and late CS:GO) rule:
// Loss Bonus:
// 0 losses: 1400 (if you lost the round but count was 0.. wait, loss adds 1)
// 1 loss count: 1400
// 2 loss count: 1900
// 3 loss count: 2400
// 4 loss count: 2900
// 5+ loss count: 3400
//
// Winning reduces the "loss counter" by 1.
//
// Special Case: Pistol Round Loser gets 1900 immediately?
// In MR12, Pistol round loser gets 1900. The "count" acts as if it is 2.
// Let's implement a robust "Loss Counter" system.

const INITIAL_TEAM_STATE = {
    name: 'Team',
    score: 0,
    money: START_MONEY,
    lossCounter: 0, // Standard start: 0 losses. First loss -> count 1 -> 1400.
    // Pistol round special: Loss -> 1900.
    equipmentValue: 0,
    aliveCount: 5
};

export const GameProvider = ({ children }) => {
    const [round, setRound] = useState(1);
    const [matchPhase, setMatchPhase] = useState('setup'); // 'setup' | 'live'
    const [startingSide, setStartingSide] = useState(null); // 'CT' | 'T'

    const [ctState, setCtState] = useState({ ...INITIAL_TEAM_STATE, name: 'CT' });
    const [tState, setTState] = useState({ ...INITIAL_TEAM_STATE, name: 'T' });
    const [history, setHistory] = useState([]);

    const startGame = (side) => {
        setStartingSide(side);
        setMatchPhase('live');
        // If we wanted to "Playing As", we could store it.
        // Ideally we might want to highlight YOUR team, but for now just standard dashboard.
    };

    // Calculate Loss Bonus based on counter
    const getLossBonus = (counter) => {
        // Clamp counter between 0 and 4 for calculation (bonus = 1400 + 500*count)
        // Wait, CS2 logic:
        // Count 0: 1400
        // Count 1: 1900
        // Count 2: 2400
        // Count 3: 2900
        // Count 4+: 3400
        // The "Loss Counter" usually tracks CONSECUTIVE LOSSES effectively.
        // If you win, counter decreases by 1.
        // Let's stick to: count is number of consecutive losses (roughly).

        if (counter <= 0) return 1400;
        if (counter >= 4) return 3400;
        return 1400 + (counter * 500);
    };

    // Advanced Process Round
    // data: { winner: 'CT'|'T', type: 'elimination'|'time'|'bomb_defused'|'bomb_exploded', bombPlanted: boolean, ctSurvivors: int, tSurvivors: int }
    const processRound = (data) => {
        const { winner, type, bombPlanted, ctSurvivors, tSurvivors } = data;
        const isCtWin = winner === 'CT';

        // Calculate Reward per Player
        let ctRewardPerPlayer = 0;
        let tRewardPerPlayer = 0;

        // --- CT SIDE LOGIC ---
        let newCtCounter = ctState.lossCounter;

        if (isCtWin) {
            newCtCounter = Math.max(0, ctState.lossCounter - 1);

            // Base Win Reward
            if (type === 'bomb_defused') ctRewardPerPlayer = 3500;
            else ctRewardPerPlayer = 3250; // Elimination or Time

        } else { // CT Loss
            newCtCounter = Math.min(4, ctState.lossCounter + 1);
            if (round === 1 || round === 13) newCtCounter = 1;

            ctRewardPerPlayer = getLossBonus(newCtCounter);
        }

        // --- T SIDE LOGIC ---
        let newTCounter = tState.lossCounter;

        if (!isCtWin) { // T Win
            newTCounter = Math.max(0, tState.lossCounter - 1);

            if (type === 'bomb_exploded') tRewardPerPlayer = 3500;
            else tRewardPerPlayer = 3250; // Elimination
        } else { // T Loss
            newTCounter = Math.min(4, tState.lossCounter + 1);
            if (round === 1 || round === 13) newTCounter = 1;

            // Base Loss Bonus
            let baseBonus = getLossBonus(newTCounter);

            // Bomb Plant Bonus (if lost but planted) -> +800 flat addition to bonus?
            // CS2: "Terrorists receive $800 bonus if they plant the bomb but lose the round."
            // This is ADDED to the loss bonus (e.g. 1400+800 = 2200).
            if (bombPlanted) {
                baseBonus += 800;
            }

            tRewardPerPlayer = baseBonus;

            // EXCEPTION: T Save on Time Loss
            // If CT wins by TIME, surviving Ts get $0.
            // Logic handled in aggregation below
            // We set a flag or handle strictly in summation
        }

        // --- AGGREGATE INCOME ---
        // CT Money Update
        // Everyone gets the reward (Win or Loss), unless specific save rules apply to CT (rare, usually get paid).
        // Assuming all 5 get paid standard reward logic for MVP.
        const totalCtIncome = 5 * ctRewardPerPlayer;
        const newCtMoney = Math.min(MAX_TEAM_MONEY, ctState.money + totalCtIncome);
        // Ideally we subtract money SPENT in the previous round, but we don't track buys yet.
        // For now, we only ADD estimated income to the pool.
        // User mentally manages "We bought down to $0".

        // T Money Update
        let totalTIncome = 0;
        if (isCtWin && type === 'time') {
            // Time Loss: Survivors($0) + Dead(Reward)
            const deadTs = 5 - tSurvivors;
            totalTIncome = (deadTs * tRewardPerPlayer) + (tSurvivors * 0);
        } else {
            // Standard: All 5 get reward
            totalTIncome = 5 * tRewardPerPlayer;
        }

        const newTMoney = Math.min(MAX_TEAM_MONEY, tState.money + totalTIncome);

        // --- STATE UPDATE ---
        setCtState(prev => ({
            ...prev,
            score: isCtWin ? prev.score + 1 : prev.score,
            money: newCtMoney,
            lossCounter: newCtCounter,
            aliveCount: ctSurvivors // Just for show/tracking
        }));

        setTState(prev => ({
            ...prev,
            score: !isCtWin ? prev.score + 1 : prev.score,
            money: newTMoney,
            lossCounter: newTCounter,
            aliveCount: tSurvivors
        }));

        setHistory([...history, { round, winner, type, bombPlanted }]);
        setRound(r => r + 1);

        // Halftime
        if (round === 12) {
            setTimeout(() => {
                alert("Halftime! Switching sides...");
                resetEconomy(START_MONEY);
            }, 500);
        }
    };

    const resetEconomy = (money = START_MONEY) => {
        setCtState(prev => ({ ...prev, money, lossCounter: 0, equipmentValue: 0 }));
        setTState(prev => ({ ...prev, money, lossCounter: 0, equipmentValue: 0 }));
    };

    const resetMatch = () => {
        setRound(1);
        setHistory([]);
        setCtState({ ...INITIAL_TEAM_STATE, name: 'CT', lossCounter: 0 });
        setTState({ ...INITIAL_TEAM_STATE, name: 'T', lossCounter: 0 });
        // Keep phases? 
        // Maybe we want to go back to Setup?
        setMatchPhase('setup');
        setStartingSide(null);
    };

    return (
        <GameContext.Provider value={{
            matchPhase,
            startingSide,
            startGame,
            round,
            ctState,
            tState,
            history,
            processRound,
            resetMatch,
            getLossBonus
        }}>
            {children}
        </GameContext.Provider>
    );
};
