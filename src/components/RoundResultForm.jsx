import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

const RoundResultForm = () => {
    const { processRound, resetMatch } = useGame();

    // Local form state
    const [winner, setWinner] = useState(null); // 'CT' | 'T'
    const [winType, setWinType] = useState(null); // 'elimination' | 'time' | 'bomb_defused' | 'bomb_exploded'
    const [bombPlanted, setBombPlanted] = useState(false);
    const [ctSurvivors, setCtSurvivors] = useState(5);
    const [tSurvivors, setTSurvivors] = useState(0); // Default 0 if they lost? Adjust based on context.

    // Reset form when round processes (but component might stay mounted, so separate reset function)
    const resetForm = () => {
        setWinner(null);
        setWinType(null);
        setBombPlanted(false);
        setCtSurvivors(5); // Optimistic defaults
        setTSurvivors(0);
    };

    const handleSubmit = () => {
        if (!winner || !winType) return;

        processRound({
            winner,
            type: winType,
            bombPlanted,
            ctSurvivors,
            tSurvivors
        });

        resetForm();
    };

    // Auto-update Bomb Planted based on Win Type logic
    useEffect(() => {
        if (winType === 'bomb_defused' || winType === 'bomb_exploded') {
            setBombPlanted(true);
        } else if (winType === 'time') {
            // Usually bomb not planted if time runs out (CT win)
            // But technically could be planted and defused... wait, no. 
            // Time runs out = Bomb NOT planted.
            // If bomb planted, timer stops and bomb timer starts. So 'Time' win implies NO bomb.
            setBombPlanted(false);
        }
    }, [winType]);

    // Handle Winner Selection to set smart defaults
    const handleWinnerSelect = (side) => {
        setWinner(side);
        setWinType(null);
        // Defaults: 
        if (side === 'CT') {
            setCtSurvivors(4);
            setTSurvivors(0); // Eliminated
        } else {
            setCtSurvivors(0); // Eliminated
            setTSurvivors(4);
        }
    };

    const isCt = winner === 'CT';
    const isT = winner === 'T';

    if (!winner) {
        return (
            <div className="glass-panel p-6 mt-6 text-center animate-fade-in">
                <h3 className="text-secondary uppercase tracking-widest text-sm font-semibold mb-4">Who Won the Round?</h3>
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => handleWinnerSelect('CT')} className="p-8 rounded-xl bg-[#5D79AE]/20 hover:bg-[#5D79AE]/40 border border-[#5D79AE]/50 transition-all">
                        <span className="text-4xl block mb-2">🛡️</span>
                        <div className="text-2xl font-bold text-ct">CT WIN</div>
                    </button>
                    <button onClick={() => handleWinnerSelect('T')} className="p-8 rounded-xl bg-[#DE9B35]/20 hover:bg-[#DE9B35]/40 border border-[#DE9B35]/50 transition-all">
                        <span className="text-4xl block mb-2">⚔️</span>
                        <div className="text-2xl font-bold text-t">T WIN</div>
                    </button>
                </div>
                <div className="mt-8 pt-4 border-t border-white/10 flex justify-center">
                    <button onClick={resetMatch} className="text-xs text-secondary hover:text-white transition-colors">
                        Reset Match
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-panel p-6 mt-6 animate-slide-up">
            <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                <h3 className="font-bold text-xl">
                    <span className={isCt ? 'text-ct' : 'text-t'}>{winner} WON</span> - Round Details
                </h3>
                <button onClick={resetForm} className="text-xs text-secondary hover:text-white">Change Winner</button>
            </div>

            {/* Win Type Selection */}
            <div className="mb-6">
                <label className="block text-secondary text-xs uppercase mb-2">Outcome</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {/* CT Win Types */}
                    {isCt && (
                        <>
                            <button
                                onClick={() => setWinType('elimination')}
                                className={`p-3 rounded-lg border text-sm font-semibold transition-all ${winType === 'elimination' ? 'bg-[#5D79AE] border-[#5D79AE] text-white' : 'bg-black/20 border-white/10 text-secondary'}`}
                            >
                                Elimination
                            </button>
                            <button
                                onClick={() => setWinType('time')}
                                className={`p-3 rounded-lg border text-sm font-semibold transition-all ${winType === 'time' ? 'bg-[#5D79AE] border-[#5D79AE] text-white' : 'bg-black/20 border-white/10 text-secondary'}`}
                            >
                                Time Run Out
                            </button>
                            <button
                                onClick={() => setWinType('bomb_defused')}
                                className={`p-3 rounded-lg border text-sm font-semibold transition-all ${winType === 'bomb_defused' ? 'bg-[#5D79AE] border-[#5D79AE] text-white' : 'bg-black/20 border-white/10 text-secondary'}`}
                            >
                                Bomb Defused
                            </button>
                        </>
                    )}

                    {/* T Win Types */}
                    {isT && (
                        <>
                            <button
                                onClick={() => setWinType('elimination')}
                                className={`p-3 rounded-lg border text-sm font-semibold transition-all ${winType === 'elimination' ? 'bg-[#DE9B35] border-[#DE9B35] text-white' : 'bg-black/20 border-white/10 text-secondary'}`}
                            >
                                Elimination
                            </button>
                            <button
                                onClick={() => setWinType('bomb_exploded')}
                                className={`p-3 rounded-lg border text-sm font-semibold transition-all ${winType === 'bomb_exploded' ? 'bg-[#DE9B35] border-[#DE9B35] text-white' : 'bg-black/20 border-white/10 text-secondary'}`}
                            >
                                Bomb Detonated
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Bomb Planted Toggle (Only relevant if Elimination or CT Win + Time?) 
               - If Bomb Defused/Exploded, it IS planted (Logic handled in effect).
               - Only relevant for: CT Win (Elimination) -> Was bomb planted? (T gets bonus).
               - T Win (Elimination) -> Was bomb planted? (Usually doesn't matter for money, just reward).
            */}
            <div className="mb-6 bg-black/20 p-4 rounded-lg flex justify-between items-center">
                <div>
                    <span className="block font-semibold">Bomb Planted?</span>
                    <span className="text-xs text-secondary">Affects T Loss Bonus</span>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setBombPlanted(true)}
                        disabled={winType === 'time' || winType === 'bomb_defused' || winType === 'bomb_exploded'} // Locked for specific types
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${bombPlanted ? 'bg-yellow-500 text-black' : 'bg-white/5 text-secondary'}`}
                    >
                        YES
                    </button>
                    <button
                        onClick={() => setBombPlanted(false)}
                        disabled={winType === 'bomb_defused' || winType === 'bomb_exploded'} // Locked for bomb events
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${!bombPlanted ? 'bg-white/10 text-white' : 'bg-white/5 text-secondary'}`}
                    >
                        NO
                    </button>
                </div>
            </div>

            {/* Survivors Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                    <label className="block text-secondary text-xs uppercase mb-2 flex justify-between">
                        <span>CT Survivors</span>
                        <span className="text-white font-mono">{ctSurvivors}</span>
                    </label>
                    <input
                        type="range" min="0" max="5"
                        value={ctSurvivors}
                        onChange={(e) => setCtSurvivors(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#5D79AE]"
                    />
                </div>
                <div>
                    <label className="block text-secondary text-xs uppercase mb-2 flex justify-between">
                        <span>T Survivors</span>
                        <span className="text-white font-mono">{tSurvivors}</span>
                    </label>
                    <input
                        type="range" min="0" max="5"
                        value={tSurvivors}
                        onChange={(e) => setTSurvivors(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#DE9B35]"
                    />
                    {winType === 'time' && isCt && tSurvivors > 0 && (
                        <div className="text-xs text-red-500 mt-1">
                            * Surviving Ts get $0 income (Save Penalty)
                        </div>
                    )}
                </div>
            </div>

            <button
                onClick={handleSubmit}
                disabled={!winType}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${winType ? 'bg-white text-black hover:bg-gray-200' : 'bg-white/10 text-white/30 cursor-not-allowed'}`}
            >
                Confirm Round End
            </button>
        </div>
    );
};

export default RoundResultForm;
