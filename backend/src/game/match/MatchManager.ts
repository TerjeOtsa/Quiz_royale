// src/game/match/MatchManager.ts

import { Match } from "./Match";

export class MatchManager {
  private matches: Map<string, Match>;

  constructor(
    private readonly onMatchTick: (roomId: string, tick: number) => void,
    private readonly onMatchFinished: (roomId: string) => void
  ) {
    this.matches = new Map<string, Match>();
  }

  startMatchForRoom(roomId: string): void {
    if (this.matches.has(roomId)) {
      // Match already running, ignore
      return;
    }

    const match = new Match(
      roomId,
      {
        tickIntervalMs: 1000,
        maxTicks: 10 // For now: 10 ticks per match
      },
      (rid, tick) => this.onMatchTick(rid, tick),
      (rid) => this.handleMatchFinish(rid)
    );

    this.matches.set(roomId, match);
    match.start();
  }

  stopMatchForRoom(roomId: string): void {
    const match = this.matches.get(roomId);
    if (!match) {
      return;
    }

    match.stop();
    this.matches.delete(roomId);
  }

  private handleMatchFinish(roomId: string): void {
    this.matches.delete(roomId);
    this.onMatchFinished(roomId);
  }
}
