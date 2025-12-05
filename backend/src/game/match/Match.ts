// src/game/match/Match.ts

export type MatchState = "waiting" | "running" | "finished";

export interface MatchOptions {
  tickIntervalMs?: number;
  maxTicks?: number;
}

export class Match {
  private readonly tickIntervalMs: number;
  private readonly maxTicks: number;
  private tickCount = 0;
  private state: MatchState = "waiting";
  private intervalHandle: ReturnType<typeof setInterval> | null = null;

  constructor(
    public readonly roomId: string,
    options: MatchOptions,
    private readonly onTick: (roomId: string, tick: number) => void,
    private readonly onFinish: (roomId: string) => void
  ) {
    this.tickIntervalMs = options.tickIntervalMs ?? 1000;
    this.maxTicks = options.maxTicks ?? 10;
  }

  start(): void {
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

  stop(): void {
    this.finish();
  }

  private finish(): void {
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
