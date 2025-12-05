// src/game/room/RoomManager.ts

import { Room } from "./Room";
import { generateId } from "../../shared/utils/id";

export class RoomManager {
  private rooms: Map<string, Room>;

  constructor() {
    this.rooms = new Map<string, Room>();
  }

  createRoom(): Room {
    const roomId = generateId();
    // Create a Room with minimal metadata. Players will be added later via joinRoom or directly.
    const room = new Room({ matchId: roomId, quizSetId: "", players: [] });
    this.rooms.set(roomId, room);
    return room;
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  joinRoom(roomId: string, playerId: string): Room | undefined {
    const room = this.rooms.get(roomId);
    if (!room) {
      return undefined;
    }

    room.addPlayer(playerId);
    return room;
  }

  leaveRoom(roomId: string, playerId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) {
      return;
    }

    room.removePlayer(playerId);

    // Optional: clean up empty rooms
    if (room.isEmpty()) {
      this.rooms.delete(roomId);
    }
  }

  /**
   * Remove player from all rooms (e.g. when socket disconnects)
   * Returns the IDs of rooms that were affected.
   */
  removePlayerFromAllRooms(playerId: string): string[] {
    const affectedRooms: string[] = [];

    for (const [roomId, room] of this.rooms.entries()) {
      if (room.hasPlayer(playerId)) {
        room.removePlayer(playerId);
        affectedRooms.push(roomId);
        if (room.isEmpty()) {
          this.rooms.delete(roomId);
        }
      }
    }

    return affectedRooms;
  }

  getRoomPlayerIds(roomId: string): string[] {
    const room = this.rooms.get(roomId);
    if (!room) {
      return [];
    }
    return room.getPlayerIds();
  }
}
