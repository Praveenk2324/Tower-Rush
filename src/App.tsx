
import './App.css';
import { GameProvider } from './store/GameContext';
import GameMap from './GameMap';

function App() {
  return (
    <GameProvider>
      <div className="App" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#1a1a1a', color: 'white' }}>
        <GameMap />
      </div>
    </GameProvider>
  );
}

export default App;
