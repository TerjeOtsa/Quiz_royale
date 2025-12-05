"use strict";
// src/game/match/MatchManager.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchManager = void 0;
const Match_1 = require("./Match");
class MatchManager {
    constructor(onMatchTick, onMatchFinished) {
        this.onMatchTick = onMatchTick;
        this.onMatchFinished = onMatchFinished;
        this.matches = new Map();
    }
    startMatchForRoom(roomId) {
        if (this.matches.has(roomId)) {
            // Match already running, ignore
            return;
        }
        const match = new Match_1.Match(roomId, {
            tickIntervalMs: 1000,
            maxTicks: 10 // For now: 10 ticks per match
        }, (rid, tick) => this.onMatchTick(rid, tick), (rid) => this.handleMatchFinish(rid));
        this.matches.set(roomId, match);
        match.start();
    }
    stopMatchForRoom(roomId) {
        const match = this.matches.get(roomId);
        if (!match) {
            return;
        }
        match.stop();
        this.matches.delete(roomId);
    }
    handleMatchFinish(roomId) {
        this.matches.delete(roomId);
        this.onMatchFinished(roomId);
    }
}
exports.MatchManager = MatchManager;
