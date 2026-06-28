// src/store/types.ts
/**
 * Defines all possible actions for the game state reducer.
 */
export type Action = {
    type: 'GAME_TICK' | 'GAME_TOGGLE' | 'ENEMY_SPAWN' | 'PROJECTILE_FIRED' | 'ENEMY_DAMAGED' | 'ENEMY_DESTROYED' | 'TOWER_PLACED' | 'START_WAVE';
    payload?: any; // Generic payload to hold complex data like delta time, enemy object, etc.
};

// Placeholder Interfaces (These will be expanded as we build out logic)
export interface Enemy {
    id: string;
    position: { x: number, y: number };
    health: number;
    maxHealth: number;
    speed: number; // units per second
    pathIndex: number; // Current index along the fixed path
    // Add a placeholder for the full path coordinates array
    pathCoordinates: Array<{x: number, y: number}>;
}

export interface TowerPlacement {
    id: string;
    x: number;
    y: number;
    type: 'Cannon' | 'Slow';
    level: number;
    cooldownTimer: number; // Time until next shot (in seconds)
    range: number;
    fireRate: number; // shots per second
}

export interface Projectile {
    id: string;
    position: { x: number, y: number };
    targetEnemyId: string;
    damage: number;
    speed: number;
}

export interface GameState {
    waveNumber: number;
    isGameActive: boolean;
    enemies: Enemy[];
    projectiles: Projectile[];
    towerPlacements: Record<string, TowerPlacement>;
    timeSinceLastSpawn: number;
    timeInCurrentWave: number;
    money: number;
}