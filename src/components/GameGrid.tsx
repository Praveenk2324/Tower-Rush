// src/components/GameGrid.tsx
import React from 'react';
import { PATH_COORDINATES } from '../constants';
import { useGameContext } from '../store/GameContext';

const GameGrid: React.FC = () => {
    const { gameState, dispatch } = useGameContext();

    const handleGridClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        dispatch({
            type: 'TOWER_PLACED',
            payload: {
                id: `tower-${Date.now()}-${Math.random()}`,
                x,
                y,
                type: 'Cannon',
                level: 1,
                cooldownTimer: 0,
                range: 150,
                fireRate: 2
            }
        });
    };

    // Helper to generate SVG path string (M x y L x y L x y...)
    const pathString = PATH_COORDINATES.map((point, index) => 
        `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');

    return (
        <div
            onClick={handleGridClick}
            style={{
            width: '800px',
            height: '600px',
            position: 'relative',
            background: 'linear-gradient(135deg, #2d1b4e 0%, #1a0f2c 100%)',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(78, 39, 78, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
            overflow: 'hidden',
            cursor: 'crosshair'
        }}>
            {/* SVG Overlay for the Path */}
            <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                {/* Outer Glow / Shadow - Purple glow */}
                <path
                    d={pathString}
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="45"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                />

                {/* The Path Ground - Deep purple path */}
                <path
                    d={pathString}
                    fill="none"
                    stroke="#3d2b69"
                    strokeWidth="40"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                />

                {/* Inner glowing core line - Magenta glow */}
                <path
                    d={pathString}
                    fill="none"
                    stroke="#c75bc1"
                    strokeWidth="2"
                    strokeDasharray="10 10"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    style={{
                        filter: 'drop-shadow(0 0 8px #c75bc1)',
                        opacity: 0.6
                    }}
                />
            </svg>

            {/* Render Towers */}
            {Object.values(gameState.towerPlacements).map((tower: any) => (
                <div key={tower.id} style={{
                    position: 'absolute',
                    left: `${tower.x}px`,
                    top: `${tower.y}px`,
                    width: '32px',
                    height: '32px',
                    backgroundColor: '#d946ef',
                    borderRadius: '8px',
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 0 15px #d946ef, inset 0 0 5px white',
                    border: '2px solid rgba(255,255,255,0.8)'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: '12px',
                        height: '12px',
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        transform: 'translate(-50%, -50%)'
                    }} />
                </div>
            ))}

            {/* Render Enemies */}
            {gameState.enemies.map((enemy: any) => (
                <div
                    key={enemy.id}
                    style={{
                        position: 'absolute',
                        left: `${enemy.position.x}px`,
                        top: `${enemy.position.y}px`,
                        width: '24px',
                        height: '24px',
                        backgroundColor: '#ec4899',
                        borderRadius: '50%',
                        transform: 'translate(-50%, -50%)',
                        boxShadow: '0 0 15px #ec4899',
                        border: '2px solid #fff'
                    }}
                >
                    {/* Health Bar */}
                    <div style={{
                        position: 'absolute',
                        top: '-10px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '30px',
                        height: '4px',
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        borderRadius: '2px',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            width: `${(enemy.health / enemy.maxHealth) * 100}%`,
                            height: '100%',
                            backgroundColor: '#d946ef'
                        }} />
                    </div>
                </div>
            ))}

            {/* Render Projectiles */}
            {gameState.projectiles.map((proj: any) => (
                <div key={proj.id} style={{
                    position: 'absolute',
                    left: `${proj.position.x}px`,
                    top: `${proj.position.y}px`,
                    width: '8px',
                    height: '8px',
                    backgroundColor: '#ffff00',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 0 10px #d946ef, 0 0 20px #ec4899'
                }} />
            ))}
        </div>
    );
};

export default GameGrid;