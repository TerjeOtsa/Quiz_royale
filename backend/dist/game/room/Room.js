"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Room = void 0;
const ws_1 = require("ws");
const prisma_1 = require("../../db/prisma");
const QUESTION_TIME_MS = 12000;
const REVEAL_TIME_MS = 4000;
const QUESTIONS_PER_MATCH = 15;
class Room {
    constructor(options) {
        this.options = options;
        this.players = [];
        this.phase = "lobby";
        this.questions = [];
        this.questionIndex = -1;
        this.currentTimeout = null;
        this.phaseEndsAt = 0;
        this.id = options.matchId;
        this.players = options.players.map(p => ({
            userId: p.userId,
            socket: p.socket,
            nickname: p.nickname,
            isAlive: true,
            score: 0
        }));
    }
    // Compatibility helpers used by RoomManager and WebSocketGateway
    addPlayer(userId, socket, nickname) {
        if (this.players.find(p => p.userId === userId))
            return;
        this.players.push({ userId, socket, nickname, isAlive: true, score: 0 });
    }
    removePlayer(userId) {
        this.players = this.players.filter(p => p.userId !== userId);
    }
    hasPlayer(userId) {
        return this.players.some(p => p.userId === userId);
    }
    getPlayerIds() {
        return this.players.map(p => p.userId);
    }
    isEmpty() {
        return this.players.length === 0;
    }
    async startGame() {
        // Load questions from DB
        const quizQuestions = await prisma_1.prisma.quizQuestion.findMany({
            where: { quizSetId: this.options.quizSetId },
            orderBy: { createdAt: "asc" },
            take: QUESTIONS_PER_MATCH
        });
        this.questions = quizQuestions.map(q => ({
            id: q.id,
            text: q.question,
            options: q.choices,
            correctIndex: q.correctIndex
        }));
        this.phase = "lobby";
        // Immediately start first question
        this.nextQuestion();
    }
    schedule(fn, delayMs) {
        if (this.currentTimeout)
            clearTimeout(this.currentTimeout);
        this.phaseEndsAt = Date.now() + delayMs;
        this.currentTimeout = setTimeout(fn, delayMs);
        this.broadcastState();
    }
    nextQuestion() {
        this.questionIndex += 1;
        const next = this.questions[this.questionIndex];
        if (!next) {
            this.finishGame();
            return;
        }
        this.phase = "question";
        this.resetAnswersForNewQuestion();
        this.broadcast({
            type: "question.started",
            question: {
                id: next.id,
                text: next.text,
                options: next.options,
                timeLimitMs: QUESTION_TIME_MS
            },
            questionIndex: this.questionIndex,
            totalQuestions: this.questions.length
        });
        this.schedule(() => this.revealQuestion(), QUESTION_TIME_MS);
    }
    resetAnswersForNewQuestion() {
        this.players.forEach(p => {
            p.lastAnswer = undefined;
        });
    }
    handleAnswer(userId, questionId, answerIndex) {
        if (this.phase !== "question")
            return;
        const player = this.players.find(p => p.userId === userId);
        if (!player || !player.isAlive)
            return;
        const currentQuestion = this.questions[this.questionIndex];
        if (!currentQuestion || currentQuestion.id !== questionId)
            return;
        // anti-spam: only first answer counts
        if (player.lastAnswer)
            return;
        const correct = answerIndex === currentQuestion.correctIndex;
        const timeRemainingMs = Math.max(this.phaseEndsAt - Date.now(), 0);
        const timeTakenMs = QUESTION_TIME_MS - timeRemainingMs;
        player.lastAnswer = { questionId, answerIndex, correct, timeMs: timeTakenMs };
        if (correct) {
            // simple scoring: base 100 + time bonus
            const bonus = Math.max(0, Math.floor((QUESTION_TIME_MS - timeTakenMs) / 100));
            player.score += 100 + bonus;
        }
    }
    revealQuestion() {
        this.phase = "reveal";
        const q = this.questions[this.questionIndex];
        const eliminated = [];
        for (const player of this.players) {
            if (!player.isAlive)
                continue;
            const ans = player.lastAnswer;
            if (!ans || !ans.correct) {
                player.isAlive = false;
                eliminated.push(player.userId);
            }
        }
        this.broadcast({
            type: "question.reveal",
            questionId: q.id,
            correctAnswerIndex: q.correctIndex,
            eliminatedPlayerIds: eliminated
        });
        // Check if we have a winner
        const alivePlayers = this.players.filter(p => p.isAlive);
        if (alivePlayers.length <= 1) {
            this.finishGame();
            return;
        }
        this.schedule(() => this.nextQuestion(), REVEAL_TIME_MS);
    }
    finishGame() {
        this.phase = "finished";
        if (this.currentTimeout)
            clearTimeout(this.currentTimeout);
        const sorted = [...this.players].sort((a, b) => b.score - a.score);
        const topScore = sorted[0]?.score ?? 0;
        const winners = sorted.filter(p => p.score === topScore && p.isAlive);
        this.broadcast({
            type: "game.finished",
            matchId: this.options.matchId,
            winners: winners.map(p => ({
                userId: p.userId,
                nickname: p.nickname ?? p.userId,
                isAlive: p.isAlive,
                score: p.score
            }))
        });
        this.broadcastState();
        // later: persist MatchResult to DB, rating changes, etc.
    }
    broadcastState() {
        const state = {
            matchId: this.options.matchId,
            phase: this.phase,
            players: this.players.map(p => ({
                userId: p.userId,
                nickname: p.nickname ?? p.userId,
                isAlive: p.isAlive,
                score: p.score
            })),
            questionIndex: this.questionIndex,
            totalQuestions: this.questions.length,
            currentQuestion: this.phase === "question" && this.questions[this.questionIndex]
                ? {
                    id: this.questions[this.questionIndex].id,
                    text: this.questions[this.questionIndex].text,
                    options: this.questions[this.questionIndex].options,
                    timeLimitMs: QUESTION_TIME_MS
                }
                : undefined,
            timeRemainingMs: Math.max(this.phaseEndsAt - Date.now(), 0)
        };
        this.broadcast({ type: "game.state", state });
    }
    broadcast(event) {
        const payload = JSON.stringify(event);
        this.players.forEach(p => {
            if (p.socket && p.socket.readyState === ws_1.WebSocket.OPEN) {
                p.socket.send(payload);
            }
        });
    }
    handleDisconnect(userId) {
        const player = this.players.find(p => p.userId === userId);
        if (!player)
            return;
        player.isAlive = false;
        // Optional: immediate elimination or grace period
    }
}
exports.Room = Room;
