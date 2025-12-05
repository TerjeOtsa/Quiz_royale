// src/index.ts

import http from "http";
import { PORT } from "./config/env";
import { createApp } from "./core/app";
import { RoomManager } from "./game/room/RoomManager";
import { WebSocketGateway } from "./core/websocket/WebSocketGateway";

const app = createApp();
const server = http.createServer(app);

const roomManager = new RoomManager();

// Initialize WebSocket gateway (rooms + match loop)
new WebSocketGateway(server, roomManager);

server.listen(PORT, () => {
  console.log(`HTTP server listening on http://localhost:${PORT}`);
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
});
