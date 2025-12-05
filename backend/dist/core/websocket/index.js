"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wss = void 0;
const ws_1 = require("ws");
const wsAuth_1 = require("./wsAuth");
exports.wss = new ws_1.WebSocketServer({
    port: 8081,
    verifyClient: (info, done) => {
        const userId = (0, wsAuth_1.authenticateWsConnection)(info);
        if (!userId) {
            return done(false, 401, "Unauthorized");
        }
        info.req.userId = userId;
        done(true);
    }
});
exports.wss.on("connection", (socket, req) => {
    const userId = req.userId;
    socket.userId = userId;
    console.log("WS connected:", userId);
});
