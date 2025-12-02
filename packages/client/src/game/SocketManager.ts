import { io, Socket } from 'socket.io-client';
import {
  Character,
  Position,
  MovementType,
  MapType,
  ChatMessage,
  ServerToClientEvents,
  ClientToServerEvents,
} from '@metaverse/shared';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

export class SocketManager {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents>;
  private character: Character;
  private playerJoinedCallbacks: Array<(player: Character) => void> = [];
  private playerLeftCallbacks: Array<(playerId: string) => void> = [];
  private playerMovedCallbacks: Array<
    (playerId: string, position: Position, movementType: MovementType) => void
  > = [];
  private playersListCallbacks: Array<(players: Character[]) => void> = [];
  private chatMessageCallbacks: Array<(message: ChatMessage) => void> = [];
  private mapChangeCallbacks: Array<(mapType: MapType) => void> = [];

  constructor(character: Character) {
    this.character = character;
    this.socket = io(SOCKET_URL);

    this.setupListeners();
  }

  private setupListeners() {
    this.socket.on('player:joined', (player) => {
      this.playerJoinedCallbacks.forEach((cb) => cb(player));
    });

    this.socket.on('player:left', (playerId) => {
      this.playerLeftCallbacks.forEach((cb) => cb(playerId));
    });

    this.socket.on('player:moved', (playerId, position, movementType) => {
      this.playerMovedCallbacks.forEach((cb) => cb(playerId, position, movementType));
    });

    this.socket.on('players:list', (players) => {
      this.playersListCallbacks.forEach((cb) => cb(players));
    });

    this.socket.on('chat:message', (message) => {
      this.chatMessageCallbacks.forEach((cb) => cb(message));
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
    });
  }

  onPlayerJoined(callback: (player: Character) => void) {
    this.playerJoinedCallbacks.push(callback);
  }

  onPlayerLeft(callback: (playerId: string) => void) {
    this.playerLeftCallbacks.push(callback);
  }

  onPlayerMoved(callback: (playerId: string, position: Position, movementType: MovementType) => void) {
    this.playerMovedCallbacks.push(callback);
  }

  onPlayersList(callback: (players: Character[]) => void) {
    this.playersListCallbacks.push(callback);
  }

  onChatMessage(callback: (message: ChatMessage) => void) {
    this.chatMessageCallbacks.push(callback);
  }

  onMapChange(callback: (mapType: MapType) => void) {
    this.mapChangeCallbacks.push(callback);
  }

  move(position: Position, movementType: MovementType) {
    this.socket.emit('player:move', position, movementType);
  }

  changeMap(mapType: MapType) {
    this.socket.emit('player:changeMap', mapType);
    this.character.mapType = mapType;
    this.mapChangeCallbacks.forEach((cb) => cb(mapType));
  }

  sendChatMessage(message: string) {
    this.socket.emit('chat:send', message);
  }

  disconnect() {
    this.socket.disconnect();
  }

  getCharacter(): Character {
    return this.character;
  }
}
