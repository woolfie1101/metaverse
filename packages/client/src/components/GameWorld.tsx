import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { Character, MapType } from '@metaverse/shared';
import { GameScene } from '../game/scenes/GameScene';
import { SocketManager } from '../game/SocketManager';
import ChatPanel from './ChatPanel';
import VoiceChat from './VoiceChat';

interface Props {
  character: Character;
}

function GameWorld({ character }: Props) {
  const gameRef = useRef<Phaser.Game | null>(null);
  const socketManagerRef = useRef<SocketManager | null>(null);
  const [currentMap, setCurrentMap] = useState<MapType>(character.mapType);

  useEffect(() => {
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-container',
      width: 1280,
      height: 720,
      backgroundColor: '#1a1a2e',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scene: [GameScene],
    };

    gameRef.current = new Phaser.Game(config);

    // Initialize Socket Manager
    socketManagerRef.current = new SocketManager(character);

    // Pass socket manager to game scene
    gameRef.current.registry.set('socketManager', socketManagerRef.current);
    gameRef.current.registry.set('character', character);

    // Listen for map changes
    socketManagerRef.current.onMapChange((newMap) => {
      setCurrentMap(newMap);
    });

    return () => {
      socketManagerRef.current?.disconnect();
      gameRef.current?.destroy(true);
    };
  }, []);

  const handleMapChange = (mapType: MapType) => {
    socketManagerRef.current?.changeMap(mapType);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0f0f1e' }}>
      {/* Game Canvas */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Map selector */}
        <div
          style={{
            padding: '15px',
            background: '#16213e',
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
            borderBottom: '2px solid #4ecdc4',
          }}
        >
          <span style={{ fontWeight: 'bold', marginRight: '10px' }}>맵 선택:</span>
          <button
            onClick={() => handleMapChange(MapType.OFFICE)}
            style={{
              background: currentMap === MapType.OFFICE ? '#4ecdc4' : '#555',
              color: currentMap === MapType.OFFICE ? '#000' : '#eee',
            }}
          >
            🏢 사무실
          </button>
          <button
            onClick={() => handleMapChange(MapType.STARDEW)}
            style={{
              background: currentMap === MapType.STARDEW ? '#4ecdc4' : '#555',
              color: currentMap === MapType.STARDEW ? '#000' : '#eee',
            }}
          >
            🌾 스타듀밸리
          </button>
          <button
            onClick={() => handleMapChange(MapType.TERRARIA)}
            style={{
              background: currentMap === MapType.TERRARIA ? '#4ecdc4' : '#555',
              color: currentMap === MapType.TERRARIA ? '#000' : '#eee',
            }}
          >
            ⛏️ 테라리아
          </button>
          <button
            onClick={() => handleMapChange(MapType.MAPLE)}
            style={{
              background: currentMap === MapType.MAPLE ? '#4ecdc4' : '#555',
              color: currentMap === MapType.MAPLE ? '#000' : '#eee',
            }}
          >
            🍁 메이플스토리
          </button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span>👤 {character.nickname}</span>
            <span
              style={{
                padding: '5px 10px',
                background: '#f39c12',
                borderRadius: '5px',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              {character.grade}
            </span>
          </div>
        </div>

        {/* Game container */}
        <div id="game-container" style={{ flex: 1 }} />

        {/* Controls info */}
        <div
          style={{
            padding: '10px',
            background: '#16213e',
            fontSize: '14px',
            borderTop: '2px solid #4ecdc4',
          }}
        >
          <strong>조작법:</strong> WASD 또는 방향키로 이동 | Shift: 달리기(등급필요) | Space: 날기(등급필요) | V:
          탈것(등급필요)
        </div>
      </div>

      {/* Right panel */}
      <div
        style={{
          width: '350px',
          background: '#16213e',
          borderLeft: '2px solid #4ecdc4',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <ChatPanel socketManager={socketManagerRef.current} />
        <VoiceChat character={character} />
      </div>
    </div>
  );
}

export default GameWorld;
