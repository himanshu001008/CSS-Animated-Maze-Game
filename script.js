/* ============================================================
    CSS Animated Maze Game — Neon Labyrinth
    script.js — Game Logic
    ============================================================ */

'use strict';

// ─── DOM References ──────────────────────────────────────────
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const winScreen = document.getElementById('win-screen');
const gameoverScreen = document.getElementById('gameover-screen');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const winMenuBtn = document.getElementById('win-menu-btn');
const gameoverRetry = document.getElementById('gameover-retry-btn');
const gameoverMenu = document.getElementById('gameover-menu-btn');

const mazeGrid = document.getElementById('maze-grid');
const scoreDisplay = document.getElementById('score-display');
const timerDisplay = document.getElementById('timer-display');
const timerCircle = document.getElementById('timer-circle');
const timerText = document.querySelector('.timer-text');
const progressBar = document.getElementById('progress-bar');

const finalTime = document.getElementById('final-time');
const finalScore = document.getElementById('final-score');
const finalMoves = document.getElementById('final-moves');
const goScore = document.getElementById('go-score');
const goMoves = document.getElementById('go-moves');

const diffBtns = document.querySelectorAll('.diff-btn');
const confettiBurst = document.getElementById('confetti-burst');

document.getElementById('year').textContent = new Date().getFullYear();

// ─── Difficulty Config ────────────────────────────────────────
const DIFFICULTIES = {
    easy: { time: 90, scoreMultiplier: 1 },
    medium: { time: 60, scoreMultiplier: 2 },
    hard: { time: 40, scoreMultiplier: 3 },
};

// ─── Maze Layouts (0 = path, 1 = wall) ───────────────────────
// 13 columns × 11 rows
const MAZES = {
    easy: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1],
        [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    medium: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    hard: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
};

// Start/End positions per difficulty
const POSITIONS = {
    easy: { start: { r: 1, c: 1 }, end: { r: 9, c: 11 } },
    medium: { start: { r: 1, c: 1 }, end: { r: 9, c: 11 } },
    hard: { start: { r: 1, c: 1 }, end: { r: 9, c: 11 } },
};

// ─── Game State ───────────────────────────────────────────────
let state = {
    difficulty: 'easy',
    timeLeft: 60,
    totalTime: 60,
    score: 0,
    moves: 0,
    playerRow: 1,
    playerCol: 1,
    isPlaying: false,
    timerInterval: null,
    maze: null,
    cells: [],
};

// ─── Difficulty Selection ─────────────────────────────────────
diffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        diffBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.difficulty = btn.dataset.diff;
    });
});

// ─── Screen Management ────────────────────────────────────────
function showScreen(screen) {
    [startScreen, gameScreen, winScreen, gameoverScreen].forEach(s => {
        s.classList.remove('active');
    });
    screen.classList.add('active');
}

// ─── Maze Rendering ──────────────────────────────────────────
function buildMaze() {
    const layout = MAZES[state.difficulty];
    const pos = POSITIONS[state.difficulty];
    state.maze = layout;
    state.cells = [];

    mazeGrid.innerHTML = '';

    const rows = layout.length;
    const cols = layout[0].length;

    // Update CSS vars for grid
    mazeGrid.style.setProperty('--maze-rows', rows);
    mazeGrid.style.setProperty('--maze-cols', cols);
    mazeGrid.style.gridTemplateColumns = `repeat(${cols}, var(--cell-size))`;
    mazeGrid.style.gridTemplateRows = `repeat(${rows}, var(--cell-size))`;

    for (let r = 0; r < rows; r++) {
        state.cells[r] = [];
        for (let c = 0; c < cols; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.r = r;
            cell.dataset.c = c;

            if (layout[r][c] === 1) {
                cell.classList.add('wall');
            } else {
                cell.classList.add('path');
            }

            if (r === pos.start.r && c === pos.start.c) cell.classList.add('start');
            if (r === pos.end.r && c === pos.end.c) cell.classList.add('end');

            mazeGrid.appendChild(cell);
            state.cells[r][c] = cell;
        }
    }
}

// ─── Player Rendering ─────────────────────────────────────────
function renderPlayer(prevR, prevC) {
    // Remove player from old cell
    if (prevR !== undefined && prevC !== undefined) {
        const prev = state.cells[prevR][prevC];
        prev.classList.remove('player-cell');
        prev.classList.add('visited');
    }

    // Add player to new cell
    const curr = state.cells[state.playerRow][state.playerCol];
    curr.classList.add('player-cell');
}

// ─── Score Update ─────────────────────────────────────────────
function updateScore(delta) {
    state.score += delta;
    if (state.score < 0) state.score = 0;
    scoreDisplay.textContent = state.score;
    scoreDisplay.classList.remove('score-pop');
    void scoreDisplay.offsetWidth; // reflow
    scoreDisplay.classList.add('score-pop');
}

// ─── Timer ───────────────────────────────────────────────────
const CIRCUMFERENCE = 2 * Math.PI * 26; // r=26

function updateTimerUI() {
    const ratio = state.timeLeft / state.totalTime;
    const offset = CIRCUMFERENCE * (1 - ratio);

    timerCircle.style.strokeDashoffset = offset;
    timerDisplay.textContent = state.timeLeft;
    progressBar.style.width = (ratio * 100) + '%';

    const isDanger = state.timeLeft <= 10;
    timerCircle.classList.toggle('danger', isDanger);
    timerText.classList.toggle('danger', isDanger);
    progressBar.classList.toggle('danger', isDanger);
}

function startTimer() {
    clearInterval(state.timerInterval);
    updateTimerUI();

    state.timerInterval = setInterval(() => {
        state.timeLeft--;
        updateTimerUI();

        if (state.timeLeft <= 0) {
            clearInterval(state.timerInterval);
            triggerGameOver();
        }
    }, 1000);
}

// ─── Movement ────────────────────────────────────────────────
function move(dr, dc) {
    if (!state.isPlaying) return;

    const newR = state.playerRow + dr;
    const newC = state.playerCol + dc;

    // Bounds check
    if (newR < 0 || newC < 0 || newR >= state.maze.length || newC >= state.maze[0].length) return;

    // Wall check
    if (state.maze[newR][newC] === 1) {
        // Wall bump animation
        const cell = state.cells[newR][newC];
        cell.style.transition = 'background 0.1s';
        cell.style.background = 'rgba(0,230,255,0.15)';
        setTimeout(() => { cell.style.background = ''; cell.style.transition = ''; }, 150);
        return;
    }

    const prevR = state.playerRow;
    const prevC = state.playerCol;

    state.playerRow = newR;
    state.playerCol = newC;
    state.moves++;

    renderPlayer(prevR, prevC);

    // Score: +5 per move, -1 penalty per move to encourage efficiency
    updateScore(5);

    // Check win
    const pos = POSITIONS[state.difficulty];
    if (newR === pos.end.r && newC === pos.end.c) {
        triggerWin();
    }
}

// ─── Game Start ───────────────────────────────────────────────
function startGame() {
    const diff = state.difficulty;
    const cfg = DIFFICULTIES[diff];

    state.timeLeft = cfg.time;
    state.totalTime = cfg.time;
    state.score = 0;
    state.moves = 0;
    state.isPlaying = true;

    const pos = POSITIONS[diff];
    state.playerRow = pos.start.r;
    state.playerCol = pos.start.c;

    buildMaze();
    renderPlayer();
    updateScore(0);
    startTimer();
    showScreen(gameScreen);
}

// ─── Win ─────────────────────────────────────────────────────
function triggerWin() {
    state.isPlaying = false;
    clearInterval(state.timerInterval);

    // Bonus score: time left × multiplier
    const bonus = state.timeLeft * DIFFICULTIES[state.difficulty].scoreMultiplier * 10;
    state.score += bonus;

    finalTime.textContent = state.timeLeft;
    finalScore.textContent = state.score;
    finalMoves.textContent = state.moves;

    showScreen(winScreen);
    spawnConfetti();
}

// ─── Game Over ────────────────────────────────────────────────
function triggerGameOver() {
    state.isPlaying = false;
    clearInterval(state.timerInterval);

    goScore.textContent = state.score;
    goMoves.textContent = state.moves;

    showScreen(gameoverScreen);
}

// ─── Confetti ────────────────────────────────────────────────
const CONFETTI_COLORS = ['#00e6ff', '#b06aff', '#ffd700', '#00ff88', '#ff4060', '#ff9f43'];

function spawnConfetti() {
    confettiBurst.innerHTML = '';
    for (let i = 0; i < 60; i++) {
        const piece = document.createElement('div');
        piece.classList.add('confetti-piece');
        piece.style.left = Math.random() * 100 + '%';
        piece.style.top = Math.random() * 30 + '%';
        piece.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
        piece.style.animationDelay = Math.random() * 0.8 + 's';
        piece.style.animationDuration = (1 + Math.random() * 1) + 's';
        piece.style.width = (6 + Math.random() * 8) + 'px';
        piece.style.height = (6 + Math.random() * 8) + 'px';
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        confettiBurst.appendChild(piece);
    }
}

// ─── Keyboard Controls ────────────────────────────────────────
document.addEventListener('keydown', e => {
    switch (e.key) {
        case 'ArrowUp': e.preventDefault(); move(-1, 0); break;
        case 'ArrowDown': e.preventDefault(); move(1, 0); break;
        case 'ArrowLeft': e.preventDefault(); move(0, -1); break;
        case 'ArrowRight': e.preventDefault(); move(0, 1); break;
        case 'w': case 'W': move(-1, 0); break;
        case 's': case 'S': move(1, 0); break;
        case 'a': case 'A': move(0, -1); break;
        case 'd': case 'D': move(0, 1); break;
    }
});

// ─── Mobile Controls ─────────────────────────────────────────
document.getElementById('ctrl-up').addEventListener('click', () => move(-1, 0));
document.getElementById('ctrl-down').addEventListener('click', () => move(1, 0));
document.getElementById('ctrl-left').addEventListener('click', () => move(0, -1));
document.getElementById('ctrl-right').addEventListener('click', () => move(0, 1));

// Touch swipe support
let touchStartX = 0, touchStartY = 0;

document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', e => {
    if (!state.isPlaying) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    const absDx = Math.abs(dx), absDy = Math.abs(dy);
    if (Math.max(absDx, absDy) < 20) return; // too small

    if (absDx > absDy) {
        move(0, dx > 0 ? 1 : -1);
    } else {
        move(dy > 0 ? 1 : -1, 0);
    }
}, { passive: true });

// ─── Button Events ────────────────────────────────────────────
startBtn.addEventListener('click', startGame);

restartBtn.addEventListener('click', () => {
    clearInterval(state.timerInterval);
    startGame();
});

playAgainBtn.addEventListener('click', () => {
    startGame();
});

winMenuBtn.addEventListener('click', () => {
    clearInterval(state.timerInterval);
    state.isPlaying = false;
    showScreen(startScreen);
});

gameoverRetry.addEventListener('click', () => {
    startGame();
});

gameoverMenu.addEventListener('click', () => {
    clearInterval(state.timerInterval);
    state.isPlaying = false;
    showScreen(startScreen);
});
