// What the client can send
export type ClientEvent =
  | {
      type: "queue.join";
      mode: "battle_royale";
      quizSetId: string;        // which quiz set to play
    }
  | {
      type: "queue.leave";
    }
  | {
      type: "answer.submit";
      questionId: string;
      answerIndex: number;      // 0-based
    }
  | {
      type: "pong";
    };

// High-level game phases
export type GamePhase = "lobby" | "question" | "reveal" | "finished";

// Minimal DTOs for the client
export interface PlayerPublicState {
  userId: string;
  nickname: string;
  isAlive: boolean;
  score: number;
}

export interface QuestionPublicState {
  id: string;
  text: string;
  options: string[];
  timeLimitMs: number;
}

export interface GameStateDto {
  matchId: string;
  phase: GamePhase;
  players: PlayerPublicState[];
  currentQuestion?: QuestionPublicState;
  questionIndex: number;
  totalQuestions: number;
  timeRemainingMs: number;
}

// What the server sends
export type ServerEvent =
  | {
      type: "queue.joined";
      queueId: string;
      estimatedWaitMs: number;
    }
  | {
      type: "queue.left";
    }
  | {
      type: "match.found";
      matchId: string;
      players: PlayerPublicState[];
    }
  | {
      type: "game.state";
      state: GameStateDto;
    }
  | {
      type: "question.started";
      question: QuestionPublicState;
      questionIndex: number;
      totalQuestions: number;
    }
  | {
      type: "question.reveal";
      questionId: string;
      correctAnswerIndex: number;
      eliminatedPlayerIds: string[];
    }
  | {
      type: "game.finished";
      matchId: string;
      winners: PlayerPublicState[];
    }
  | {
      type: "error";
      message: string;
      code?: string;
    };
