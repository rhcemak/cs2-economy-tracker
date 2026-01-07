import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

const RoundControlPanel = () => {
    const { processRound, round } = useGame();

    const [winner, setWinner] = useState(null);
    const [winType, setWinType] = useState(null);
    const [bombPlanted, setBombPlanted] = useState(false);
    const [ctSurvivors, setCtSurvivors] = useState(5);
    const [tSurvivors, setTSurvivors] = useState(0);

    useEffect(() => {
        if (winType === 'bomb_defused' || winType === 'bomb_exploded') {
            setBombPlanted(true);
        } else if (winType === 'time') {
            setBombPlanted(false);
        }
    }, [winType]);

    const handleWinnerSelect = (side) => {
        setWinner(side);
        if (side === 'CT') {
            setCtSurvivors(5);
            setTSurvivors(0);
        } else {
            setCtSurvivors(0);
            setTSurvivors(5);
        }
        setWinType(null);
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

        setWinner(null);
        setWinType(null);
        setBombPlanted(false);
        setCtSurvivors(5);
        setTSurvivors(5);
    };

    return (
        <div className="bg-[#1a1c22] rounded-xl border border-white/10 p-6 h-full flex flex-col">
            {/* Header */}
            <div className="text-center mb-6 pb-4 border-b border-white/10">
                <h3 className="text-2xl font-bold text-white">Round {round}</h3>
                <p className="text-sm text-white/60 mt-1">Enter round results</p>
            </div>

            {/* Winner Selection */}
            <div className="mb-8">
                <label className="block text-sm font-semibold text-white/80 mb-4">Round Winner</label>
                <div className="grid grid-cols-2 gap-6">
                    <button
                        onClick={() => handleWinnerSelect('CT')}
                        className={`p-6 rounded-lg border-2 transition-all font-bold text-xl ${winner === 'CT'
                            ? 'bg-[#5D79AE] border-[#5D79AE] text-white shadow-lg'
                            : 'bg-[#5D79AE]/10 border-[#5D79AE]/30 text-[#5D79AE] hover:bg-[#5D79AE]/20 hover:border-[#5D79AE]/50'
                            }`}
                    >
                        CT
                    </button>
                    <button
                        onClick={() => handleWinnerSelect('T')}
                        className={`p-6 rounded-lg border-2 transition-all font-bold text-xl ${winner === 'T'
                            ? 'bg-[#DE9B35] border-[#DE9B35] text-white shadow-lg'
                            : 'bg-[#DE9B35]/10 border-[#DE9B35]/30 text-[#DE9B35] hover:bg-[#DE9B35]/20 hover:border-[#DE9B35]/50'
                            }`}
                    >
                        T
                    </button>
                </div>
            </div>

            {/* Win Type */}
            <div className={`mb-8 transition-opacity ${winner ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                <label className="block text-sm font-semibold text-white/80 mb-4">How did they win?</label>
                <div className="space-y-3">
                    {winner === 'CT' ? (
                        <>
                            {['elimination', 'time', 'bomb_defused'].map(type => (
                                <button
                                    key={type}
                                    onClick={() => setWinType(type)}
                                    className={`w-full p-3 rounded-lg text-left font-medium transition-all ${winType === type
                                        ? 'bg-[#5D79AE] text-white'
                                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                                        }`}
                                >
                                    {type === 'elimination' && 'Elimination'}
                                    {type === 'time' && 'Time Expired'}
                                    {type === 'bomb_defused' && 'Bomb Defused'}
                                </button>
                            ))}
                        </>
                    ) : (
                        <>
                            {['elimination', 'bomb_exploded'].map(type => (
                                <button
                                    key={type}
                                    onClick={() => setWinType(type)}
                                    className={`w-full p-3 rounded-lg text-left font-medium transition-all ${winType === type
                                        ? 'bg-[#DE9B35] text-white'
                                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                                        }`}
                                >
                                    {type === 'elimination' && 'Elimination'}
                                    {type === 'bomb_exploded' && 'Bomb Exploded'}
                                </button>
                            ))}
                        </>
                    )}
                </div>
            </div>

            {/* Bomb Status */}
            <div className={`mb-8 transition-opacity ${winner ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                <div className="bg-white/5 rounded-lg p-4 flex items-center justify-between gap-6">
                    <label className="text-sm font-semibold text-white/80">Bomb Planted?</label>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setBombPlanted(true)}
                            disabled={winType === 'bomb_defused' || winType === 'bomb_exploded' || winType === 'time'}
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${bombPlanted
                                ? 'bg-yellow-500 text-black'
                                : 'bg-white/10 text-white/50 hover:bg-white/20'
                                }`}
                        >
                            YES
                        </button>
                        <button
                            onClick={() => setBombPlanted(false)}
                            disabled={winType === 'bomb_defused' || winType === 'bomb_exploded'}
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${!bombPlanted
                                ? 'bg-red-500 text-white'
                                : 'bg-white/10 text-white/50 hover:bg-white/20'
                                }`}
                        >
                            NO
                        </button>
                    </div>
                </div>
            </div>

            {/* Survivors */}
            <div className={`mb-8 transition-opacity ${winner ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                <label className="block text-sm font-semibold text-white/80 mb-4">Survivors</label>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-[#5D79AE] mb-2">CT Alive</label>
                        <input
                            type="number"
                            min="0"
                            max="5"
                            value={ctSurvivors}
                            onChange={(e) => setCtSurvivors(parseInt(e.target.value) || 0)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white text-center font-mono text-lg focus:outline-none focus:border-[#5D79AE]"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-[#DE9B35] mb-2">T Alive</label>
                        <input
                            type="number"
                            min="0"
                            max="5"
                            value={tSurvivors}
                            onChange={(e) => setTSurvivors(parseInt(e.target.value) || 0)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white text-center font-mono text-lg focus:outline-none focus:border-[#DE9B35]"
                        />
                    </div>
                </div>
            </div>

            {/* Submit Button */}
            <button
                onClick={handleSubmit}
                disabled={!winner || !winType}
                className={`w-full py-4 rounded-lg font-bold text-lg transition-all mt-auto ${winner && winType
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-white/5 text-white/30 cursor-not-allowed'
                    }`}
            >
                Next Round →
            </button>
        </div>
    );
};

export default RoundControlPanel;
