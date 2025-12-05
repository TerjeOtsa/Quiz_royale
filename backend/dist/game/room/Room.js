"use strict";
// src/game/room/Room.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.Room = void 0;
class Room {
    constructor(id) {
        this.id = id;
        this.players = new Map();
    }
    addPlayer(playerId) {
        if (!this.players.has(playerId)) {
            this.players.set(playerId, { id: playerId });
        }
    }
    removePlayer(playerId) {
        this.players.delete(playerId);
    }
    hasPlayer(playerId) {
        return this.players.has(playerId);
    }
    getPlayerIds() {
        return Array.from(this.players.keys());
    }
    isEmpty() {
        return this.players.size === 0;
    }
}
exports.Room = Room;
