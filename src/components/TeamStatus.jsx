import React from 'react';
import { useGame } from '../context/GameContext';

const TeamStatus = ({ side }) => {
    const { ctState, tState, getLossBonus } = useGame();
    const state = side === 'CT' ? ctState : tState;
    const isCt = side === 'CT';
    const themeColor = isCt ? '#5D79AE' : '#DE9B35';
    const themeBg = isCt ? 'bg-[#5D79AE]' : 'bg-[#DE9B35]';

    const lossBonus = getLossBonus(state.lossCounter);
    const avgMoney = Math.floor(state.money / 5);

    let buyType = 'HARD ECO';
    let buyColor = 'text-red-400';

    if (avgMoney >= 4000) {
        buyType = 'FULL BUY';
        buyColor = 'text-green-400';
    } else if (avgMoney >= 3300) {
        buyType = 'LIGHT BUY';
        buyColor = 'text-yellow-400';
    } else if (avgMoney >= 1900) {
        buyType = 'ECO / SAVE';
        buyColor = 'text-orange-400';
    }

    return (
        <div className="bg-[#1a1c22] rounded-xl border border-white/10 overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div
                className="p-4 flex justify-between items-center border-b border-white/10"
                style={{ backgroundColor: `${themeColor}15` }}
            >
                <h2 className="text-2xl font-bold" style={{ color: themeColor }}>{side}</h2>
                <div className="text-5xl font-bold text-white">{state.score}</div>
            </div>

            {/* Data Table */}
            <div className="flex-1 p-4">
                <table className="w-full border-collapse">
                    <tbody>
                        {/* Team Bank Row */}
                        <tr className="border-b border-white/10">
                            <td className="py-3 px-2 text-sm font-semibold text-white/60">Team Bank</td>
                            <td className="py-3 px-2 text-right">
                                <div className="text-2xl font-bold text-white font-mono">
                                    ${state.money.toLocaleString()}
                                </div>
                                <div className="text-xs text-white/40 mt-1">
                                    ~${avgMoney.toLocaleString()} per player
                                </div>
                            </td>
                        </tr>

                        {/* Loss Bonus Row */}
                        <tr className="border-b border-white/10">
                            <td className="py-3 px-2 text-sm font-semibold text-white/60">Loss Bonus</td>
                            <td className="py-3 px-2 text-right">
                                <div className="text-lg font-bold" style={{ color: themeColor }}>
                                    +${lossBonus}
                                </div>
                                <div className="flex gap-1 justify-end mt-2">
                                    {[0, 1, 2, 3, 4].map(level => (
                                        <div
                                            key={level}
                                            className={`w-8 h-2 rounded-sm ${level < state.lossCounter ? themeBg : 'bg-white/10'}`}
                                        />
                                    ))}
                                </div>
                            </td>
                        </tr>

                        {/* Strategy Row */}
                        <tr>
                            <td className="py-3 px-2 text-sm font-semibold text-white/60">Strategy</td>
                            <td className="py-3 px-2 text-right">
                                <span className={`text-lg font-bold uppercase ${buyColor}`}>
                                    {buyType}
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TeamStatus;
