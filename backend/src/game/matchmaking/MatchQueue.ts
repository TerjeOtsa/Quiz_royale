import { QueuePlayer } from "./matchmakingTypes";

export class MatchQueue {
  private players: QueuePlayer[] = [];

  constructor(
    public readonly id: string,
    private readonly minPlayers: number,
    private readonly maxPlayers: number
  ) {}

  addPlayer(player: QueuePlayer): boolean {
    if (this.players.find(p => p.userId === player.userId)) {
      return false; // already queued
    }
    this.players.push(player);
    return true;
  }

  removePlayer(userId: string) {
    this.players = this.players.filter(p => p.userId !== userId);
  }

  getPlayers(): QueuePlayer[] {
    return this.players;
  }

  size() {
    return this.players.length;
  }

  popMatch(): QueuePlayer[] | null {
    if (this.players.length < this.minPlayers) {
      return null;
    }

    const count = Math.min(this.maxPlayers, this.players.length);
    const matchPlayers = this.players.slice(0, count);
    this.players = this.players.slice(count);
    return matchPlayers;
  }
}
