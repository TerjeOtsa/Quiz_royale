"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateWsConnection = authenticateWsConnection;
const jwt_1 = require("../../config/jwt");
function authenticateWsConnection(info) {
    try {
        const url = new URL(info.req.url, "http://localhost");
        const token = url.searchParams.get("token");
        if (!token)
            return null;
        const data = (0, jwt_1.verifyAccessToken)(token);
        return data.userId;
    }
    catch {
        return null;
    }
}
