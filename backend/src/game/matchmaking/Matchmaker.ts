import { MatchQueue } from "./MatchQueue";
import { makeQueueId, QueueKey, QueuePlayer } from "./matchmakingTypes";
import { RoomManager } from "../room/RoomManager";
import { prisma } from "../../db/prisma";

const MIN_PLAYERS = 4;
const MAX_PLAYERS = 16;

export class Matchmaker {
  private queues = new Map<string, MatchQueue>();
  private tickInterval: NodeJS.Timeout | null = null;

  constructor(private roomManager: RoomManager) {}

  start() {
    if (this.tickInterval) return;
    this.tickInterval = setInterval(() => this.tick(), 1000);
  }

  stop() {
    if (!this.tickInterval) return;
    clearInterval(this.tickInterval);
    this.tickInterval = null;
  }

  joinQueue(key: QueueKey, player: QueuePlayer): MatchQueue {
    const queueId = makeQueueId(key);
    let queue = this.queues.get(queueId);

    if (!queue) {
      queue = new MatchQueue(queueId, MIN_PLAYERS, MAX_PLAYERS);
      this.queues.set(queueId, queue);
    }

    queue.addPlayer(player);
    return queue;
  }

  leaveQueue(userId: string) {
    for (const queue of this.queues.values()) {
      queue.removePlayer(userId);
    }
  }

  private async tick() {
    for (const [queueId, queue] of this.queues.entries()) {
      if (queue.size() < MIN_PLAYERS) continue;

      const players = queue.popMatch();
      if (!players) continue;

      await this.createMatchFromQueue(queueId, players);
    }
  }

  private async createMatchFromQueue(queueId: string, players: QueuePlayer[]) {
    const [mode, quizSetId] = queueId.split(":");

    const match = await prisma.match.create({
      data: {
        mode: mode as any,
        quizSetId,
        // fill in other fields as needed
      },
    });

    // Create an in-memory room and add players using the existing RoomManager API.
    // RoomManager.createRoom() returns a Room that supports addPlayer()/removePlayer().
    const room = this.roomManager.createRoom();

    // NOTE: the WebSocket layer should be responsible for attaching sockets/nicknames
    // to the created room and notifying clients. We intentionally do not mutate the
    // room here to avoid coupling matchmaking to socket-level concerns.

    // TODO: start the match loop for this room (e.g., via MatchManager.startMatchForRoom)
    // The Matchmaker doesn't directly control the MatchManager here. The caller
    // (WebSocket gateway) should call into the MatchManager to kick off the match.
  }
}
