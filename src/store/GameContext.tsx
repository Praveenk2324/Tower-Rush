// src/store/GameContext.tsx
import React, { createContext, useReducer } from 'react';
import { gameReducer, initialState } from './gameReducer';
import type { GameState } from './types';
// claude --resume fd791c37-6908-41df-9821-d0c9334b6122
/**
 * Context that provides the global state and dispatch function for the entire game application.
 */
export const GameContext = createContext<any>(null); // Using 'any' temporarily due to complexity

interface GameProviderProps {
    children: React.ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
    const [state, dispatch] = useReducer(gameReducer, initialState);

    // We wrap the actual context provision here so all components can access state/dispatch
    return (
        <GameContext.Provider value={{ gameState: state, dispatch }}>
            {children}
        </GameContext.Provider>
    );
};

/**
 * Custom hook to easily consume the game state and dispatcher anywhere in the component tree.
 */
export const useGameContext = () => {
    const context = React.useContext(GameContext);
    if (context === null) {
        throw new Error('useGameContext must be used within a GameProvider');
    }
    return context;
};