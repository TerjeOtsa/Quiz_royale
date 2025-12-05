"use strict";
// src/core/websocket/WebSocketGateway.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSocketGateway = void 0;
const ws_1 = require("ws");
const MatchManager_1 = require("../../game/match/MatchManager");
const id_1 = require("../../shared/utils/id");
class WebSocketGateway {
    constructor(server, roomManager) {
        // Map sockets to player IDs
        this.socketToPlayerId = new Map();
        this.roomManager = roomManager;
        this.matchManager = new MatchManager_1.MatchManager((roomId, tick) => {
            this.broadcastToRoom(roomId, {
                type: "match_tick",
                payload: { roomId, tick }
            });
        }, (roomId) => {
            this.broadcastToRoom(roomId, {
                type: "match_finished",
                payload: { roomId }
            });
        });
        this.wss = new ws_1.WebSocketServer({ server });
        this.wss.on("connection", (socket) => {
            this.handleConnection(socket);
        });
    }
    handleConnection(socket) {
        const playerId = (0, id_1.generateId)();
        this.socketToPlayerId.set(socket, playerId);
        const welcomeMessage = {
            type: "welcome",
            payload: { playerId }
        };
        this.safeSend(socket, welcomeMessage);
        socket.on("message", (data) => {
            this.handleMessage(socket, data);
        });
        socket.on("close", () => {
            this.handleClose(socket);
        });
    }
    handleMessage(socket, data) {
        const playerId = this.socketToPlayerId.get(socket);
        if (!playerId) {
            // Should not happen, but guard anyway
            this.safeSend(socket, {
                type: "error",
                payload: { message: "Unknown player." }
            });
            return;
        }
        let parsed;
        try {
            const text = typeof data === "string" ? data : data.toString("utf-8");
            parsed = JSON.parse(text);
        }
        catch (err) {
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
                    const _exhaustiveCheck = parsed;
                    console.warn("Received unknown message type:", _exhaustiveCheck);
                    this.safeSend(socket, {
                        type: "error",
                        payload: { message: "Unknown message type." }
                    });
                    break;
                }
            }
        }
        catch (err) {
            console.error("Error while handling client message:", err);
            this.safeSend(socket, {
                type: "error",
                payload: {
                    message: "Internal server error while handling message."
                }
            });
        }
    }
    handleClose(socket) {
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
    broadcastRoomState(roomId) {
        const playerIds = this.roomManager.getRoomPlayerIds(roomId);
        const message = {
            type: "joined_room",
            payload: {
                roomId,
                players: playerIds
            }
        };
        this.broadcastToRoom(roomId, message);
    }
    broadcastToRoom(roomId, message) {
        const playerIds = this.roomManager.getRoomPlayerIds(roomId);
        if (playerIds.length === 0) {
            return;
        }
        for (const [socket, playerId] of this.socketToPlayerId.entries()) {
            if (playerIds.includes(playerId) &&
                socket.readyState === ws_1.WebSocket.OPEN) {
                this.safeSend(socket, message);
            }
        }
    }
    safeSend(socket, message) {
        if (socket.readyState === ws_1.WebSocket.OPEN) {
            socket.send(JSON.stringify(message));
        }
    }
}
exports.WebSocketGateway = WebSocketGateway;
