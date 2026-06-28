// src/GameMap.tsx
import React, { useEffect, useRef } from 'react';
import GameGrid from './components/GameGrid';
import { useGameContext } from './store/GameContext';

/**
 * Main component that manages the game loop using requestAnimationFrame.
 * This hook is responsible for running the physics and logic updates every frame.
 */
const GameMap: React.FC = () => {
  // Get necessary state and dispatch functions from context
  const { gameState, dispatch } = useGameContext();

  // Ref to hold the animation frame ID for cleanup
  const animationRef = useRef<number>(0);

  useEffect(() => {
    let lastTime = performance.now();

    /**
     * The primary game loop function. Runs on every browser repaint cycle.
     */
    const animate = (currentTime: DOMHighResTimeStamp) => {
      // Calculate the time delta since the last frame, crucial for framerate independence.
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      if (gameState.isGameActive && deltaTime > 0) {
        // Dispatch a generic 'TICK' action containing the delta time.
        // The reducer logic will handle movement, collision detection, and targeting based on this delta.
        dispatch({ type: 'GAME_TICK', payload: deltaTime });
      }

      // Schedule the next frame update
      animationRef.current = requestAnimationFrame(animate);
    };

    // Start the loop
    animationRef.current = requestAnimationFrame(animate);

    // Cleanup function to stop the animation frame when component unmounts or dependencies change
    return () => {
      cancelAnimationFrame(animationRef.current!);
    };
  }, [gameState.isGameActive, dispatch]); // Depend on state and dispatch for re-running effect

  // Helper to spawn an enemy
  const handleSpawnEnemy = () => {
    dispatch({
      type: 'ENEMY_SPAWN',
      payload: {
        id: `enemy-${Date.now()}`,
        position: { x: -50, y: 150 }, // Starting point
        health: 100,
        maxHealth: 100,
        speed: 100, // pixels per second
        pathIndex: 0
      }
    });
  };

  return (
    <div className="game-map-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Tower Defense Map (MVP)</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => dispatch({ type: 'GAME_TOGGLE' })}
            style={{ padding: '10px 20px', backgroundColor: gameState.isGameActive ? '#ff3366' : '#00ffff', color: gameState.isGameActive ? 'white' : 'black', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {gameState.isGameActive ? 'Pause Game' : 'Start Game'}
          </button>
          <button 
            onClick={() => dispatch({ type: 'START_WAVE' })}
            style={{ padding: '10px 20px', backgroundColor: '#33ff33', color: 'black', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            disabled={gameState.waveNumber > 0} // Only needed to start the first wave
          >
            Start Automatic Waves
          </button>
          <button 
            onClick={handleSpawnEnemy}
            style={{ padding: '10px 20px', backgroundColor: '#333', color: 'white', border: '1px solid #666', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Spawn 1 Enemy
          </button>
        </div>
      </div>
      <div style={{ color: '#aaa', fontSize: '14px', display: 'flex', justifyContent: 'space-between' }}>
        <div>
            Wave: {gameState.waveNumber} | Time in Wave: {Math.floor(gameState.timeInCurrentWave / 1000)}s / 5s | Enemies on Map: {gameState.enemies.length}
        </div>
        <div style={{ color: '#00ff00', fontWeight: 'bold', fontSize: '18px' }}>
            Money: ${gameState.money} (Towers cost $50)
        </div>
      </div>
      {/* GameGrid consumes the global context to render its elements */}
      <GameGrid />
    </div>
  );
};

export default GameMap;