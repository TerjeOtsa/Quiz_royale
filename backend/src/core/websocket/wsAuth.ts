import { verifyAccessToken } from "../../config/jwt";

export function authenticateWsConnection(info: any) {
  try {
    const url = new URL(info.req.url, "http://localhost");
    const token = url.searchParams.get("token");

    if (!token) return null;

    const data = verifyAccessToken(token);
    return data.userId;
  } catch {
    return null;
  }
}
