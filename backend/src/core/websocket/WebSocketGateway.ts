// src/core/websocket/WebSocketGateway.ts

import { Server as HttpServer } from "http";
import { WebSocketServer, WebSocket, RawData } from "ws";
import { ClientMessage, ServerMessage } from "./messageTypes";
import { RoomManager } from "../../game/room/RoomManager";
import { MatchManager } from "../../game/match/MatchManager";
import { generateId } from "../../shared/utils/id";

export class WebSocketGateway {
  private readonly wss: WebSocketServer;
  private readonly roomManager: RoomManager;
  private readonly matchManager: MatchManager;

  // Map sockets to player IDs
  private readonly socketToPlayerId = new Map<WebSocket, string>();

  constructor(server: HttpServer, roomManager: RoomManager) {
    this.roomManager = roomManager;

    this.matchManager = new MatchManager(
      (roomId, tick) => {
        this.broadcastToRoom(roomId, {
          type: "match_tick",
          payload: { roomId, tick }
        });
      },
      (roomId) => {
        this.broadcastToRoom(roomId, {
          type: "match_finished",
          payload: { roomId }
        });
      }
    );

    this.wss = new WebSocketServer({ server });

    this.wss.on("connection", (socket: WebSocket) => {
      this.handleConnection(socket);
    });
  }

  private handleConnection(socket: WebSocket): void {
    const playerId = generateId();
    this.socketToPlayerId.set(socket, playerId);

    const welcomeMessage: ServerMessage = {
      type: "welcome",
      payload: { playerId }
    };

    this.safeSend(socket, welcomeMessage);

    socket.on("message", (data: RawData) => {
      this.handleMessage(socket, data);
    });

    socket.on("close", () => {
      this.handleClose(socket);
    });
  }

  private handleMessage(socket: WebSocket, data: RawData): void {
    const playerId = this.socketToPlayerId.get(socket);
    if (!playerId) {
      // Should not happen, but guard anyway
      this.safeSend(socket, {
        type: "error",
        payload: { message: "Unknown player." }
      });
      return;
    }

    let parsed: ClientMessage;

    try {
      const text = typeof data === "string" ? data : data.toString("utf-8");
      parsed = JSON.parse(text) as ClientMessage;
    } catch (err) {
      console.error("Failed to parse client message:", err);
      this.safeSend(socket, {
        type: "error",
        payload: { message: "Invalid JSON message." }
      });
      return;
    }

    try {
      switch (parsed.type) {
        case "ping":
          this.safeSend(socket, { type: "pong" });
          break;

        case "create_room": {
          const room = this.roomManager.createRoom();
          this.roomManager.joinRoom(room.id, playerId);

          this.safeSend(socket, {
            type: "room_created",
            payload: { roomId: room.id }
          });

          this.broadcastRoomState(room.id);

          // Start a simple match loop for this room
          this.matchManager.startMatchForRoom(room.id);
          break;
        }

        case "join_room": {
          const { roomId } = parsed.payload;

          const room = this.roomManager.joinRoom(roomId, playerId);
          if (!room) {
            this.safeSend(socket, {
              type: "error",
              payload: { message: `Room ${roomId} does not exist.` }
            });
            return;
          }

          this.broadcastRoomState(roomId);
          break;
        }

        default: {
          const _exhaustiveCheck: never = parsed;
          console.warn("Received unknown message type:", _exhaustiveCheck);
          this.safeSend(socket, {
            type: "error",
            payload: { message: "Unknown message type." }
          });
          break;
        }
      }
    } catch (err) {
      console.error("Error while handling client message:", err);
      this.safeSend(socket, {
        type: "error",
        payload: {
          message: "Internal server error while handling message."
        }
      });
    }
  }

  private handleClose(socket: WebSocket): void {
    const playerId = this.socketToPlayerId.get(socket);
    if (!playerId) {
      return;
    }

    this.socketToPlayerId.delete(socket);

    const affectedRooms = this.roomManager.removePlayerFromAllRooms(playerId);

    for (const roomId of affectedRooms) {
      this.broadcastRoomState(roomId);
    }
  }

  private broadcastRoomState(roomId: string): void {
    const playerIds = this.roomManager.getRoomPlayerIds(roomId);

    const message: ServerMessage = {
      type: "joined_room",
      payload: {
        roomId,
        players: playerIds
      }
    };

    this.broadcastToRoom(roomId, message);
  }

  private broadcastToRoom(roomId: string, message: ServerMessage): void {
    const playerIds = this.roomManager.getRoomPlayerIds(roomId);
    if (playerIds.length === 0) {
      return;
    }

    for (const [socket, playerId] of this.socketToPlayerId.entries()) {
      if (
        playerIds.includes(playerId) &&
        socket.readyState === WebSocket.OPEN
      ) {
        this.safeSend(socket, message);
      }
    }
  }

  private safeSend(socket: WebSocket, message: ServerMessage): void {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message));
    }
  }
}
