import React from 'react';
import { useGame } from '../context/GameContext';

const Scoreboard = () => {
    const { history, round } = useGame();

    // Create empty slots for up to 24 rounds (MR12 x 2)
    const slots = Array(24).fill(null).map((_, i) => history[i] || null);

    return (
        <div className="glass-panel p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-secondary font-bold">ROUND {round}</span>
                <span className="text-xs text-secondary">MR12</span>
            </div>

            <div className="flex gap-1 overflow-x-auto pb-2">
                {slots.map((item, idx) => {
                    let bgClass = 'bg-white/5';
                    if (item) {
                        bgClass = item.winner === 'CT' ? 'bg-[#5D79AE]' : 'bg-[#DE9B35]';
                    } else if (idx === round - 1) {
                        bgClass = 'bg-white/30 animate-pulse'; // Current round marker
                    }

                    return (
                        <div
                            key={idx}
                            className={`h-8 w-6 rounded-sm flex-shrink-0 flex items-center justify-center text-[10px] font-bold ${bgClass}`}
                            title={item ? `${item.winner} - ${item.type}` : `Round ${idx + 1}`}
                        >
                            {idx + 1}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Scoreboard;
