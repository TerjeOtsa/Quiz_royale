"use strict";
// src/game/room/RoomManager.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomManager = void 0;
const Room_1 = require("./Room");
const id_1 = require("../../shared/utils/id");
class RoomManager {
    constructor() {
        this.rooms = new Map();
    }
    createRoom() {
        const roomId = (0, id_1.generateId)();
        // Create a Room with minimal metadata. Players will be added later via joinRoom or directly.
        const room = new Room_1.Room({ matchId: roomId, quizSetId: "", players: [] });
        this.rooms.set(roomId, room);
        return room;
    }
    getRoom(roomId) {
        return this.rooms.get(roomId);
    }
    joinRoom(roomId, playerId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return undefined;
        }
        room.addPlayer(playerId);
        return room;
    }
    leaveRoom(roomId, playerId) {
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
    removePlayerFromAllRooms(playerId) {
        const affectedRooms = [];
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
    getRoomPlayerIds(roomId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return [];
        }
        return room.getPlayerIds();
    }
}
exports.RoomManager = RoomManager;
