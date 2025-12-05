// src/core/websocket/messageTypes.ts

export type ClientMessage =
  | { type: "ping" }
  | { type: "create_room" }
  | { type: "join_room"; payload: { roomId: string } };

export type ServerMessage =
  | { type: "welcome"; payload: { playerId: string } }
  | { type: "pong" }
  | { type: "room_created"; payload: { roomId: string } }
  | {
      type: "joined_room";
      payload: { roomId: string; players: string[] };
    }
  | {
      type: "player_left";
      payload: { roomId: string; players: string[] };
    }
  | {
      type: "match_tick";
      payload: { roomId: string; tick: number };
    }
  | {
      type: "match_finished";
      payload: { roomId: string };
    }
  | {
      type: "error";
      payload: { message: string };
    };
