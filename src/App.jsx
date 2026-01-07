import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import EconomyDashboard from './components/EconomyDashboard';
import StartScreen from './components/StartScreen';

const GameContent = () => {
  const { matchPhase } = useGame();

  if (matchPhase === 'setup') {
    return <StartScreen />;
  }

  return <EconomyDashboard />;
};

function App() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}

export default App;
