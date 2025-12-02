import { Server, Socket } from 'socket.io';
import { characterService } from '../services/characterService';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  Position,
  MovementType,
  MapType,
  PlayerGrade,
  ChatMessage,
} from '@metaverse/shared';
import { v4 as uuidv4 } from 'uuid';

interface SocketData {
  playerId: string;
  mapType: MapType;
}

export function setupGameServer(io: Server<ClientToServerEvents, ServerToClientEvents, {}, SocketData>) {
  io.on('connection', async (socket: Socket<ClientToServerEvents, ServerToClientEvents, {}, SocketData>) => {
    console.log('Player connected:', socket.id);

    const ipAddress = socket.handshake.address;

    try {
      // Get player by IP
      const player = await characterService.getCharacterByIp(ipAddress);

      if (!player) {
        socket.emit('error', 'No character found for this IP address');
        socket.disconnect();
        return;
      }

      // Store player data in socket
      socket.data.playerId = player.id;
      socket.data.mapType = player.mapType;

      // Set player online
      await characterService.setOnlineStatus(player.id, true);

      // Join room for current map
      socket.join(player.mapType);

      // Send current player list in the same map
      const playersInMap = await characterService.getOnlinePlayersInMap(player.mapType);
      socket.emit('players:list', playersInMap);

      // Notify others in the same map
      socket.to(player.mapType).emit('player:joined', {
        id: player.id,
        nickname: player.nickname,
        spriteData: player.spriteData,
        position: player.position,
        mapType: player.mapType,
        grade: player.grade,
        movementType: player.movementType,
        createdAt: player.createdAt,
        updatedAt: player.updatedAt,
      });

      // Handle player movement
      socket.on('player:move', async (position: Position, movementType: MovementType) => {
        try {
          const playerId = socket.data.playerId;
          const player = await characterService.getCharacterById(playerId);

          if (!player) return;

          // Check if player can use this movement type based on grade
          if (!canUseMovementType(player.grade, movementType)) {
            socket.emit('error', 'Your grade does not allow this movement type');
            return;
          }

          // Update position and movement type
          await characterService.updatePosition(playerId, position);
          await characterService.updateMovementType(playerId, movementType);

          // Broadcast to others in the same map
          socket.to(socket.data.mapType).emit('player:moved', playerId, position, movementType);
        } catch (error) {
          console.error('Error handling player move:', error);
        }
      });

      // Handle map change
      socket.on('player:changeMap', async (newMapType: MapType) => {
        try {
          const playerId = socket.data.playerId;
          const oldMapType = socket.data.mapType;

          // Leave old map room
          socket.leave(oldMapType);

          // Update map in database
          await characterService.updateMapType(playerId, newMapType);

          // Join new map room
          socket.join(newMapType);
          socket.data.mapType = newMapType;

          // Notify old map that player left
          socket.to(oldMapType).emit('player:left', playerId);

          // Get players in new map
          const playersInNewMap = await characterService.getOnlinePlayersInMap(newMapType);
          socket.emit('players:list', playersInNewMap);

          // Notify new map that player joined
          const player = await characterService.getCharacterById(playerId);
          if (player) {
            socket.to(newMapType).emit('player:joined', {
              id: player.id,
              nickname: player.nickname,
              spriteData: player.spriteData,
              position: player.position,
              mapType: player.mapType,
              grade: player.grade,
              movementType: player.movementType,
              createdAt: player.createdAt,
              updatedAt: player.updatedAt,
            });
          }
        } catch (error) {
          console.error('Error handling map change:', error);
        }
      });

      // Handle chat messages
      socket.on('chat:send', async (message: string) => {
        try {
          const playerId = socket.data.playerId;
          const player = await characterService.getCharacterById(playerId);

          if (!player) return;

          const chatMessage: ChatMessage = {
            id: uuidv4(),
            playerId: player.id,
            nickname: player.nickname,
            message: message.substring(0, 500), // Limit message length
            timestamp: new Date(),
          };

          // Broadcast to all players in the same map (including sender)
          io.to(socket.data.mapType).emit('chat:message', chatMessage);
        } catch (error) {
          console.error('Error handling chat message:', error);
        }
      });

      // Handle disconnect
      socket.on('disconnect', async () => {
        try {
          const playerId = socket.data.playerId;
          await characterService.setOnlineStatus(playerId, false);

          // Notify others in the same map
          socket.to(socket.data.mapType).emit('player:left', playerId);

          console.log('Player disconnected:', socket.id, playerId);
        } catch (error) {
          console.error('Error handling disconnect:', error);
        }
      });
    } catch (error) {
      console.error('Error in socket connection:', error);
      socket.disconnect();
    }
  });
}

function canUseMovementType(grade: PlayerGrade, movementType: MovementType): boolean {
  switch (grade) {
    case PlayerGrade.BASIC:
      return movementType === MovementType.WALK;
    case PlayerGrade.BRONZE:
      return movementType === MovementType.WALK || movementType === MovementType.RUN;
    case PlayerGrade.SILVER:
      return (
        movementType === MovementType.WALK ||
        movementType === MovementType.RUN ||
        movementType === MovementType.FLY
      );
    case PlayerGrade.GOLD:
    case PlayerGrade.ADMIN:
      return true; // Can use all movement types
    default:
      return false;
  }
}
