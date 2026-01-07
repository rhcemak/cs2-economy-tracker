import React from 'react';
import { useGame } from '../context/GameContext';
import TeamStatus from './TeamStatus';
import RoundControlPanel from './RoundControlPanel';

const EconomyDashboard = () => {
    const { round, resetMatch } = useGame();

    return (
        <div className="min-h-screen p-6 max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white">CS2 Economy Tracker</h1>
                    <p className="text-white/60 mt-1">Track team economy and make strategic decisions</p>
                </div>
                <button
                    onClick={resetMatch}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-semibold transition-colors border border-red-500/30"
                >
                    Reset Match
                </button>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* CT Team */}
                <div className="lg:col-span-1">
                    <TeamStatus side="CT" />
                </div>

                {/* Control Panel */}
                <div className="lg:col-span-1">
                    <RoundControlPanel />
                </div>

                {/* T Team */}
                <div className="lg:col-span-1">
                    <TeamStatus side="T" />
                </div>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center text-white/40 text-sm">
                CS2 MR12 Economy System • Max Loss Bonus: $3,400
            </div>
        </div>
    );
};

export default EconomyDashboard;
