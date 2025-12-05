// src/game/room/Room.ts

export interface RoomPlayer {
  id: string;
}

export class Room {
  public readonly id: string;
  private players: Map<string, RoomPlayer>;

  constructor(id: string) {
    this.id = id;
    this.players = new Map<string, RoomPlayer>();
  }

  addPlayer(playerId: string): void {
    if (!this.players.has(playerId)) {
      this.players.set(playerId, { id: playerId });
    }
  }

  removePlayer(playerId: string): void {
    this.players.delete(playerId);
  }

  hasPlayer(playerId: string): boolean {
    return this.players.has(playerId);
  }

  getPlayerIds(): string[] {
    return Array.from(this.players.keys());
  }

  isEmpty(): boolean {
    return this.players.size === 0;
  }
}
