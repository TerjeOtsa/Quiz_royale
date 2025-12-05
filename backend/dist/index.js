"use strict";
// src/index.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const env_1 = require("./config/env");
const app_1 = require("./core/app");
const RoomManager_1 = require("./game/room/RoomManager");
const WebSocketGateway_1 = require("./core/websocket/WebSocketGateway");
const app = (0, app_1.createApp)();
const server = http_1.default.createServer(app);
const roomManager = new RoomManager_1.RoomManager();
// Initialize WebSocket gateway (rooms + match loop)
new WebSocketGateway_1.WebSocketGateway(server, roomManager);
server.listen(env_1.PORT, () => {
    console.log(`HTTP server listening on http://localhost:${env_1.PORT}`);
    console.log(`WebSocket server listening on ws://localhost:${env_1.PORT}`);
});
