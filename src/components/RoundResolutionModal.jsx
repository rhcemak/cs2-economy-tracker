import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

const RoundResolutionModal = ({ onClose }) => {
    const { processRound } = useGame();

    // Local form state
    const [step, setStep] = useState(1); // 1: Winner, 2: Details
    const [winner, setWinner] = useState(null);
    const [winType, setWinType] = useState(null);
    const [bombPlanted, setBombPlanted] = useState(false);
    const [ctSurvivors, setCtSurvivors] = useState(5);
    const [tSurvivors, setTSurvivors] = useState(0);

    const isCt = winner === 'CT';
    const isT = winner === 'T';

    const handleWinnerSelect = (side) => {
        setWinner(side);
        // Set Defaults
        if (side === 'CT') {
            setCtSurvivors(5);
            setTSurvivors(0);
        } else {
            setCtSurvivors(0);
            setTSurvivors(5);
        }
        setStep(2);
    };

    // Auto-logic for bomb toggle
    useEffect(() => {
        if (winType === 'bomb_defused' || winType === 'bomb_exploded') {
            setBombPlanted(true);
        } else if (winType === 'time') {
            setBombPlanted(false);
        }
    }, [winType]);

    const handleSubmit = () => {
        if (!winner || !winType) return;
        processRound({
            winner,
            type: winType,
            bombPlanted,
            ctSurvivors,
            tSurvivors
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-[#18191c] border border-white/10 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-slide-up">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-white/5">
                    <h2 className="text-xl font-bold tracking-tight">Resolve Round Outcome</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-secondary hover:text-white transition-colors">
                        ✕
                    </button>
                </div>

                <div className="p-6">
                    {step === 1 && (
                        <div className="grid grid-cols-2 gap-4 h-64">
                            <button onClick={() => handleWinnerSelect('CT')} className="rounded-xl bg-[#5D79AE]/10 border border-[#5D79AE]/30 hover:bg-[#5D79AE]/20 hover:scale-[1.02] transition-all flex flex-col items-center justify-center gap-4 group">
                                <span className="text-6xl group-hover:scale-110 transition-transform">🛡️</span>
                                <span className="text-2xl font-bold text-[#5D79AE]">CT WON</span>
                            </button>
                            <button onClick={() => handleWinnerSelect('T')} className="rounded-xl bg-[#DE9B35]/10 border border-[#DE9B35]/30 hover:bg-[#DE9B35]/20 hover:scale-[1.02] transition-all flex flex-col items-center justify-center gap-4 group">
                                <span className="text-6xl group-hover:scale-110 transition-transform">⚔️</span>
                                <span className="text-2xl font-bold text-[#DE9B35]">T WON</span>
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="animate-fade-in">
                            <div className="flex items-center gap-4 mb-8">
                                <button onClick={() => setStep(1)} className="text-sm text-secondary hover:text-white">← Back</button>
                                <h3 className={`text-2xl font-black ${isCt ? 'text-[#5D79AE]' : 'text-[#DE9B35]'}`}>
                                    {winner} VICTORY
                                </h3>
                            </div>

                            {/* Outcome Grid */}
                            <div className="mb-8">
                                <label className="text-xs uppercase text-secondary font-bold mb-3 block">Victory Type</label>
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                    {isCt ? (
                                        <>
                                            {['elimination', 'time', 'bomb_defused'].map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setWinType(type)}
                                                    className={`p-3 rounded-lg border text-sm font-bold capitalize transition-all ${winType === type
                                                        ? 'bg-[#5D79AE] border-[#5D79AE] text-white shadow-lg shadow-[#5D79AE]/20'
                                                        : 'bg-white/5 border-white/5 text-secondary hover:bg-white/10'}`}
                                                >
                                                    {type.replace('_', ' ')}
                                                </button>
                                            ))}
                                        </>
                                    ) : (
                                        <>
                                            {['elimination', 'bomb_exploded'].map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setWinType(type)}
                                                    className={`p-3 rounded-lg border text-sm font-bold capitalize transition-all ${winType === type
                                                        ? 'bg-[#DE9B35] border-[#DE9B35] text-white shadow-lg shadow-[#DE9B35]/20'
                                                        : 'bg-white/5 border-white/5 text-secondary hover:bg-white/10'}`}
                                                >
                                                    {type.replace('_', ' ')}
                                                </button>
                                            ))}
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Bomb Toggle */}
                            <div className="mb-8 flex items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
                                <div>
                                    <span className="font-bold block">Bomb Planted?</span>
                                    <span className="text-xs text-secondary">Bonus for T side loss ($800)</span>
                                </div>
                                <div className="flex bg-black/40 rounded-lg p-1">
                                    <button
                                        onClick={() => setBombPlanted(true)}
                                        disabled={winType === 'bomb_defused' || winType === 'bomb_exploded' || winType === 'time'}
                                        className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${bombPlanted ? 'bg-yellow-500 text-black shadow-lg' : 'text-secondary hover:text-white'}`}
                                    >
                                        YES
                                    </button>
                                    <button
                                        onClick={() => setBombPlanted(false)}
                                        disabled={winType === 'bomb_defused' || winType === 'bomb_exploded'}
                                        className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${!bombPlanted ? 'bg-white/20 text-white shadow-lg' : 'text-secondary hover:text-white'}`}
                                    >
                                        NO
                                    </button>
                                </div>
                            </div>

                            {/* Survivors */}
                            <div className="grid grid-cols-2 gap-8 mb-8">
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-xs font-bold text-[#5D79AE]">CT SURVIVORS</span>
                                        <span className="font-mono">{ctSurvivors}</span>
                                    </div>
                                    <input
                                        type="range" min="0" max="5"
                                        value={ctSurvivors}
                                        onChange={(e) => setCtSurvivors(parseInt(e.target.value))}
                                        className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-[#5D79AE]/20 accent-[#5D79AE]"
                                    />
                                </div>
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-xs font-bold text-[#DE9B35]">T SURVIVORS</span>
                                        <span className="font-mono">{tSurvivors}</span>
                                    </div>
                                    <input
                                        type="range" min="0" max="5"
                                        value={tSurvivors}
                                        onChange={(e) => setTSurvivors(parseInt(e.target.value))}
                                        className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-[#DE9B35]/20 accent-[#DE9B35]"
                                    />
                                    {winType === 'time' && isCt && (
                                        <div className="text-[10px] text-red-400 mt-2 font-medium">
                                            ⚠️ Survivors get $0 income
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleSubmit}
                                disabled={!winType}
                                className={`w-full py-4 rounded-xl font-bold text-lg tracking-wide transition-all ${winType
                                        ? (isCt ? 'bg-[#5D79AE] hover:bg-[#4a628c] text-white shadow-lg shadow-[#5D79AE]/30' : 'bg-[#DE9B35] hover:bg-[#c2862a] text-black shadow-lg shadow-[#DE9B35]/30')
                                        : 'bg-white/5 text-white/20 cursor-not-allowed'
                                    }`}
                            >
                                CONFIRM ROUND END
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RoundResolutionModal;
