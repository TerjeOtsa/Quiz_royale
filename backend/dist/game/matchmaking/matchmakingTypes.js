"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeQueueId = makeQueueId;
function makeQueueId(key) {
    return `${key.mode}:${key.quizSetId}`;
}
