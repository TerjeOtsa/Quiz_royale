// src/shared/utils/id.ts

export function generateId(): string {
  // Simple unique-ish ID generator (good enough for in-memory rooms/players)
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `${timestamp}-${randomPart}`;
}
