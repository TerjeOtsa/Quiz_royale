"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchQueue = void 0;
class MatchQueue {
    constructor(id, minPlayers, maxPlayers) {
        this.id = id;
        this.minPlayers = minPlayers;
        this.maxPlayers = maxPlayers;
        this.players = [];
    }
    addPlayer(player) {
        if (this.players.find(p => p.userId === player.userId)) {
            return false; // already queued
        }
        this.players.push(player);
        return true;
    }
    removePlayer(userId) {
        this.players = this.players.filter(p => p.userId !== userId);
    }
    getPlayers() {
        return this.players;
    }
    size() {
        return this.players.length;
    }
    popMatch() {
        if (this.players.length < this.minPlayers) {
            return null;
        }
        const count = Math.min(this.maxPlayers, this.players.length);
        const matchPlayers = this.players.slice(0, count);
        this.players = this.players.slice(count);
        return matchPlayers;
    }
}
exports.MatchQueue = MatchQueue;
