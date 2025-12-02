import { pool } from '../db';
import { v4 as uuidv4 } from 'uuid';
import {
  Character,
  Player,
  PlayerGrade,
  MovementType,
  MapType,
  Position,
} from '@metaverse/shared';

export class CharacterService {
  async getCharacterByIp(ipAddress: string): Promise<Player | null> {
    const result = await pool.query(
      'SELECT * FROM players WHERE ip_address = $1 LIMIT 1',
      [ipAddress]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToPlayer(result.rows[0]);
  }

  async getCharacterById(id: string): Promise<Player | null> {
    const result = await pool.query('SELECT * FROM players WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToPlayer(result.rows[0]);
  }

  async checkNicknameExists(nickname: string): Promise<boolean> {
    const result = await pool.query('SELECT id FROM players WHERE nickname = $1', [nickname]);
    return result.rows.length > 0;
  }

  async createCharacter(
    nickname: string,
    ipAddress: string,
    spriteData: string
  ): Promise<Player> {
    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO players (id, nickname, ip_address, sprite_data, position_x, position_y, map_type, grade, movement_type, is_online)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [id, nickname, ipAddress, spriteData, 100, 100, MapType.OFFICE, PlayerGrade.BASIC, MovementType.WALK, true]
    );

    return this.mapRowToPlayer(result.rows[0]);
  }

  async updatePosition(playerId: string, position: Position): Promise<void> {
    await pool.query(
      'UPDATE players SET position_x = $1, position_y = $2, last_seen = CURRENT_TIMESTAMP WHERE id = $3',
      [position.x, position.y, playerId]
    );
  }

  async updateMovementType(playerId: string, movementType: MovementType): Promise<void> {
    await pool.query(
      'UPDATE players SET movement_type = $1, last_seen = CURRENT_TIMESTAMP WHERE id = $2',
      [movementType, playerId]
    );
  }

  async updateMapType(playerId: string, mapType: MapType): Promise<void> {
    await pool.query(
      'UPDATE players SET map_type = $1, last_seen = CURRENT_TIMESTAMP WHERE id = $2',
      [mapType, playerId]
    );
  }

  async updateGrade(playerId: string, grade: PlayerGrade): Promise<void> {
    await pool.query(
      'UPDATE players SET grade = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [grade, playerId]
    );
  }

  async setOnlineStatus(playerId: string, isOnline: boolean): Promise<void> {
    await pool.query(
      'UPDATE players SET is_online = $1, last_seen = CURRENT_TIMESTAMP WHERE id = $2',
      [isOnline, playerId]
    );
  }

  async getOnlinePlayersInMap(mapType: MapType): Promise<Character[]> {
    const result = await pool.query(
      'SELECT * FROM players WHERE is_online = true AND map_type = $1',
      [mapType]
    );

    return result.rows.map((row) => this.mapRowToCharacter(row));
  }

  private mapRowToPlayer(row: any): Player {
    return {
      id: row.id,
      nickname: row.nickname,
      ipAddress: row.ip_address,
      spriteData: row.sprite_data,
      position: { x: row.position_x, y: row.position_y },
      mapType: row.map_type as MapType,
      grade: row.grade as PlayerGrade,
      movementType: row.movement_type as MovementType,
      isOnline: row.is_online,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      lastSeen: row.last_seen,
    };
  }

  private mapRowToCharacter(row: any): Character {
    return {
      id: row.id,
      nickname: row.nickname,
      spriteData: row.sprite_data,
      position: { x: row.position_x, y: row.position_y },
      mapType: row.map_type as MapType,
      grade: row.grade as PlayerGrade,
      movementType: row.movement_type as MovementType,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export const characterService = new CharacterService();
