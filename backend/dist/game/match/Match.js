"use strict";
// src/game/match/Match.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.Match = void 0;
class Match {
    constructor(roomId, options, onTick, onFinish) {
        this.roomId = roomId;
        this.onTick = onTick;
        this.onFinish = onFinish;
        this.tickCount = 0;
        this.state = "waiting";
        this.intervalHandle = null;
        this.tickIntervalMs = options.tickIntervalMs ?? 1000;
        this.maxTicks = options.maxTicks ?? 10;
    }
    start() {
        if (this.state !== "waiting") {
            return;
        }
        this.state = "running";
        this.intervalHandle = setInterval(() => {
            this.tickCount += 1;
            this.onTick(this.roomId, this.tickCount);
            if (this.tickCount >= this.maxTicks) {
                this.finish();
            }
        }, this.tickIntervalMs);
    }
    stop() {
        this.finish();
    }
    finish() {
        if (this.intervalHandle) {
            clearInterval(this.intervalHandle);
            this.intervalHandle = null;
        }
        if (this.state !== "finished") {
            this.state = "finished";
            this.onFinish(this.roomId);
        }
    }
}
exports.Match = Match;
