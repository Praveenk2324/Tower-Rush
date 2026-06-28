// src/store/gameReducer.ts
import type { Action, GameState, Enemy } from './types';
import { PATH_COORDINATES } from '../constants';

// Initial state placeholder
export const initialState: GameState = {
    waveNumber: 0,
    isGameActive: false,
    enemies: [],
    projectiles: [],
    towerPlacements: {},
    timeSinceLastSpawn: 0,
    timeInCurrentWave: 0,
    money: 150, // Starting money
};

/**
 * The central reducer function. This is where all game physics and logic reside.
 * It must be pure and deterministic.
 */
export const gameReducer = (state: GameState, action: Action): GameState => {
    let newState = { ...state }; // Start with a shallow copy

    switch (action.type) {
        case 'GAME_TICK':
            const deltaTime = action.payload;

            // 1. Enemy Movement Calculation
            let updatedEnemies: Enemy[] = state.enemies.map(enemy => {
                if (enemy.pathIndex >= PATH_COORDINATES.length - 1) return { ...enemy }; // Clone to avoid mutation
                
                const currentTarget = PATH_COORDINATES[enemy.pathIndex + 1];
                const dx = currentTarget.x - enemy.position.x;
                const dy = currentTarget.y - enemy.position.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                const moveDist = enemy.speed * (deltaTime / 1000); // Speed in pixels per second
                
                if (distance <= moveDist) {
                    // Reached the waypoint
                    return {
                        ...enemy,
                        position: { ...currentTarget },
                        pathIndex: enemy.pathIndex + 1
                    };
                } else {
                    // Move towards the waypoint
                    const ratio = moveDist / distance;
                    return {
                        ...enemy,
                        position: {
                            x: enemy.position.x + dx * ratio,
                            y: enemy.position.y + dy * ratio
                        }
                    };
                }
            });

            // 2. Tower Targeting & Firing
            let newProjectiles = [...state.projectiles];
            let updatedTowers = { ...state.towerPlacements };
            
            Object.keys(updatedTowers).forEach(towerId => {
                let tower = { ...updatedTowers[towerId] };
                tower.cooldownTimer -= (deltaTime / 1000);
                
                if (tower.cooldownTimer <= 0) {
                    // Find target
                    const target = updatedEnemies.find(e => {
                        const dx = e.position.x - tower.x;
                        const dy = e.position.y - tower.y;
                        return Math.sqrt(dx*dx + dy*dy) <= tower.range;
                    });
                    
                    if (target) {
                        tower.cooldownTimer = 1 / tower.fireRate; // Reset cooldown
                        newProjectiles.push({
                            id: `proj-${Date.now()}-${Math.random()}`,
                            position: { x: tower.x, y: tower.y },
                            targetEnemyId: target.id,
                            damage: 35,
                            speed: 400 // pixels per second
                        });
                    }
                }
                updatedTowers[towerId] = tower;
            });
            
            let newMoney = state.money;

            // 3. Projectile Movement & Collision Detection
            let activeProjectiles: Projectile[] = [];
            newProjectiles.forEach(proj => {
                const target = updatedEnemies.find(e => e.id === proj.targetEnemyId);
                if (!target) return; // Enemy died, projectile disappears
                
                const dx = target.position.x - proj.position.x;
                const dy = target.position.y - proj.position.y;
                const distance = Math.sqrt(dx*dx + dy*dy);
                const moveDist = proj.speed * (deltaTime / 1000);
                
                if (distance <= moveDist) {
                    // Hit!
                    if (target.health > 0) {
                        target.health -= proj.damage;
                        if (target.health <= 0) {
                            newMoney += 15; // Gain $15 per kill
                        }
                    }
                } else {
                    // Move
                    const ratio = moveDist / distance;
                    activeProjectiles.push({
                        ...proj,
                        position: {
                            x: proj.position.x + dx * ratio,
                            y: proj.position.y + dy * ratio
                        }
                    });
                }
            });
            
            // Remove dead enemies
            updatedEnemies = updatedEnemies.filter(e => e.health > 0);

            // 4. Automatic Wave Spawner Logic (5 seconds per wave)
            let newTimeSinceLastSpawn = state.timeSinceLastSpawn + deltaTime;
            let newTimeInCurrentWave = state.timeInCurrentWave + deltaTime;
            let newWaveNumber = state.waveNumber;

            // Check if 5 seconds have passed
            if (newTimeInCurrentWave >= 5000) {
                newTimeInCurrentWave = 0;
                newWaveNumber += 1;
            }

            // Spawn 1 enemy per second as long as we are past wave 0
            if (newWaveNumber > 0 && newTimeSinceLastSpawn >= 1000) { 
                newTimeSinceLastSpawn = 0;
                
                updatedEnemies.push({
                    id: `enemy-${Date.now()}-${Math.random()}`,
                    position: { x: PATH_COORDINATES[0].x, y: PATH_COORDINATES[0].y },
                    health: 100 + newWaveNumber * 20,
                    maxHealth: 100 + newWaveNumber * 20,
                    speed: 100 + (newWaveNumber - 1) * 20, // Speed increases by 20 every wave
                    pathIndex: 0
                });
            }

            return {
                ...newState,
                enemies: updatedEnemies,
                projectiles: activeProjectiles,
                towerPlacements: updatedTowers,
                timeSinceLastSpawn: newTimeSinceLastSpawn,
                timeInCurrentWave: newTimeInCurrentWave,
                waveNumber: newWaveNumber,
                money: newMoney
            };

        case 'ENEMY_SPAWN':
            // Logic to add a new enemy object to the state array.
            return { ...newState, enemies: [...newState.enemies, action.payload] };

        case 'PROJECTILE_FIRED':
             // Add projectile data to the projectiles array.
            return { ...newState, projectiles: [...newState.projectiles, action.payload] };

        case 'ENEMY_DESTROYED':
            // Filter out enemies that died and update resources/score (if implemented).
            const newEnemies = newState.enemies.filter(e => e.id !== action.payload.enemyId);
            return { ...newState, enemies: newEnemies };

        case 'GAME_TOGGLE':
            return { ...newState, isGameActive: !newState.isGameActive };

        case 'START_WAVE':
            return {
                ...newState,
                waveNumber: 1, // Jump straight to wave 1
                timeInCurrentWave: 0,
                timeSinceLastSpawn: 0,
                isGameActive: true
            };

        case 'TOWER_PLACED':
            const towerCost = 50; // Cost of a tower
            if (newState.money >= towerCost) {
                return {
                    ...newState,
                    money: newState.money - towerCost,
                    towerPlacements: {
                        ...newState.towerPlacements,
                        [action.payload.id]: action.payload
                    }
                };
            }
            return state;

        default:
            return state;
    }
};