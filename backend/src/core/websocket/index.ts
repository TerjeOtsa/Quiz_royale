import { WebSocketServer } from "ws";
import { authenticateWsConnection } from "./wsAuth";

export const wss = new WebSocketServer({
  port: 8081,
  verifyClient: (info, done) => {
    const userId = authenticateWsConnection(info);
    if (!userId) {
      return done(false, 401, "Unauthorized");
    }

  (info.req as any).userId = userId;
    done(true);
  }
});

wss.on("connection", (socket, req) => {
  const userId = (req as any).userId;
  (socket as any).userId = userId;
  console.log("WS connected:", userId);
});
