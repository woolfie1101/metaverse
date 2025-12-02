// Player/Character types
export enum PlayerGrade {
  BASIC = 'BASIC',       // 걷기만 가능
  BRONZE = 'BRONZE',     // 달리기 가능
  SILVER = 'SILVER',     // 날기 가능
  GOLD = 'GOLD',         // 탈것 가능
  ADMIN = 'ADMIN',       // 모든 기능
}

export enum MovementType {
  WALK = 'WALK',
  RUN = 'RUN',
  FLY = 'FLY',
  VEHICLE = 'VEHICLE',
}

export enum MapType {
  OFFICE = 'OFFICE',
  STARDEW = 'STARDEW',
  TERRARIA = 'TERRARIA',
  MAPLE = 'MAPLE',
}

export interface Position {
  x: number;
  y: number;
}

export interface Character {
  id: string;
  nickname: string;
  spriteData: string; // Base64 or URL to sprite
  position: Position;
  mapType: MapType;
  grade: PlayerGrade;
  movementType: MovementType;
  createdAt: Date;
  updatedAt: Date;
}

export interface Player extends Character {
  ipAddress: string;
  isOnline: boolean;
  lastSeen: Date;
}

// Socket events
export interface ServerToClientEvents {
  'player:joined': (player: Character) => void;
  'player:left': (playerId: string) => void;
  'player:moved': (playerId: string, position: Position, movementType: MovementType) => void;
  'players:list': (players: Character[]) => void;
  'chat:message': (message: ChatMessage) => void;
  'error': (error: string) => void;
}

export interface ClientToServerEvents {
  'player:move': (position: Position, movementType: MovementType) => void;
  'player:changeMap': (mapType: MapType) => void;
  'chat:send': (message: string) => void;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  nickname: string;
  message: string;
  timestamp: Date;
}

// API Request/Response types
export interface CreateCharacterRequest {
  nickname: string;
  photoData?: string; // Base64 encoded photo
  useRandom: boolean;
}

export interface CreateCharacterResponse {
  success: boolean;
  character?: Character;
  error?: string;
}

export interface GetCharacterResponse {
  success: boolean;
  character?: Character;
  error?: string;
}

export interface UpdateGradeRequest {
  playerId: string;
  grade: PlayerGrade;
  adminToken: string;
}
