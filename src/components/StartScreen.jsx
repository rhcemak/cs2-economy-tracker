import React from 'react';
import { useGame } from '../context/GameContext';

const StartScreen = () => {
    const { startGame } = useGame();

    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center">
            <h1 className="text-4xl md:text-5xl font-black mb-12 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-white to-yellow-300">
                STARTING SIDE
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl px-4">
                {/* CT Card */}
                <button
                    onClick={() => startGame('CT')}
                    className="group relative h-64 rounded-2xl bg-[#5D79AE]/10 border border-[#5D79AE]/30 p-8 flex flex-col items-center justify-center gap-4 transition-all hover:bg-[#5D79AE]/20 hover:scale-[1.02] hover:shadow-[0_0_40px_-10px_rgba(93,121,174,0.3)]"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#5D79AE]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                    <span className="text-6xl mb-2 filter drop-shadow-[0_0_10px_rgba(93,121,174,0.5)]">🛡️</span>
                    <h2 className="text-3xl font-bold text-[#5D79AE]">CT SIDE</h2>
                    <p className="text-sm text-center text-[#5D79AE]/70 max-w-[200px]">
                        Defend the sites. Manage economy carefully.
                    </p>
                </button>

                {/* T Card */}
                <button
                    onClick={() => startGame('T')}
                    className="group relative h-64 rounded-2xl bg-[#DE9B35]/10 border border-[#DE9B35]/30 p-8 flex flex-col items-center justify-center gap-4 transition-all hover:bg-[#DE9B35]/20 hover:scale-[1.02] hover:shadow-[0_0_40px_-10px_rgba(222,155,53,0.3)]"
                >
                    <div className="absolute inset-0 bg-gradient-to-tl from-[#DE9B35]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                    <span className="text-6xl mb-2 filter drop-shadow-[0_0_10px_rgba(222,155,53,0.5)]">⚔️</span>
                    <h2 className="text-3xl font-bold text-[#DE9B35]">T SIDE</h2>
                    <p className="text-sm text-center text-[#DE9B35]/70 max-w-[200px]">
                        Attack and plant. High risk, high reward.
                    </p>
                </button>
            </div>

            <p className="mt-12 text-white/20 text-sm">Select your team's starting side for this match</p>
        </div>
    );
};

export default StartScreen;
