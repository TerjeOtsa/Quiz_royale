export type QueueMode = "battle_royale";

export interface QueuePlayer {
  userId: string;
  socket: WebSocket;
  rating: number | null;
  joinedAt: number;
  nickname: string;
}

export interface QueueKey {
  mode: QueueMode;
  quizSetId: string;
}

export function makeQueueId(key: QueueKey): string {
  return `${key.mode}:${key.quizSetId}`;
}
