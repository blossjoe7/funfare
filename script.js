/* ============ NAVIGATION ============ */
const home = document.getElementById('home');
const stages = {
  ttt: document.getElementById('stage-ttt'),
  memory: document.getElementById('stage-memory'),
  snake: document.getElementById('stage-snake'),
  mole: document.getElementById('stage-mole'),
};
let activeGame = null;
let intervals = { snake: null, mole: null };

function openGame(name) {
  sfx.click();
  home.classList.add('hidden');
  Object.values(stages).forEach(s => s.classList.remove('active'));
  stages[name].classList.add('active');
  activeGame = name;
  if (name === 'ttt') initTTT();
  if (name === 'memory') initMemory();
  if (name === 'snake') initSnake();
  if (name === 'mole') initMole();
}

function goHome() {
  sfx.click();
  clearInterval(intervals.snake); intervals.snake = null;
  clearInterval(intervals.mole); intervals.mole = null;
  document.removeEventListener('keydown', snakeKeyHandler);
  Object.values(stages).forEach(s => s.classList.remove('active'));
  home.classList.remove('hidden');
  activeGame = null;
}

document.querySelectorAll('.game-card').forEach(card => {
  card.addEventListener('click', () => openGame(card.dataset.game));
  card.setAttribute('tabindex', '0');
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGame(card.dataset.game); }
  });
});

document.querySelectorAll('.back-btn').forEach(btn => {
  btn.addEventListener('click', goHome);
});

/* ============ TIC TAC TOE ============ */
let tttBoard, tttGameOver;

function initTTT() {
  tttBoard = Array(9).fill(null);
  tttGameOver = false;
  document.getElementById('tttMsg').textContent = "You're X — the computer is O. Your turn!";
  const grid = document.getElementById('tttGrid');
  grid.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('button');
    cell.className = 'ttt-cell';
    cell.dataset.index = i;
    cell.addEventListener('click', () => tttPlayerMove(i));
    grid.appendChild(cell);
  }
}

const TTT_LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function tttWinner(board) {
  for (const [a,b,c] of TTT_LINES) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) return board[a];
  }
  if (board.every(c => c)) return 'draw';
  return null;
}

function tttPlayerMove(i) {
  if (tttGameOver || tttBoard[i]) return;
  sfx.click();
  tttBoard[i] = 'X';
  renderTTT();
  const win = tttWinner(tttBoard);
  if (win) { endTTT(win); return; }
  document.getElementById('tttMsg').textContent = "Computer's turn...";
  setTimeout(tttComputerMove, 500);
}

function tttComputerMove() {
  if (tttGameOver) return;
  const move = bestTTTMove(tttBoard);
  if (move === -1) return;
  tttBoard[move] = 'O';
  renderTTT();
  const win = tttWinner(tttBoard);
  if (win) { endTTT(win); return; }
  document.getElementById('tttMsg').textContent = 'Your turn!';
}

function bestTTTMove(board) {
  const empty = board.map((v,i) => v ? -1 : i).filter(i => i !== -1);
  if (empty.length === 0) return -1;
  for (const i of empty) {
    const copy = [...board]; copy[i] = 'O';
    if (tttWinner(copy) === 'O') return i;
  }
  for (const i of empty) {
    const copy = [...board]; copy[i] = 'X';
    if (tttWinner(copy) === 'X') return i;
  }
  if (!board[4]) return 4;
  const corners = [0,2,6,8].filter(i => !board[i]);
  if (corners.length) return corners[Math.floor(Math.random()*corners.length)];
  return empty[Math.floor(Math.random()*empty.length)];
}

function renderTTT() {
  document.querySelectorAll('.ttt-cell').forEach((cell,i) => {
    const v = tttBoard[i];
    cell.textContent = v || '';
    cell.disabled = !!v || tttGameOver;
  });
}

function endTTT(result) {
  tttGameOver = true;
  renderTTT();
  if (result === 'draw') { sfx.draw(); document.getElementById('tttMsg').textContent = "It's a tie! Good game."; }
  else if (result === 'X') { sfx.win(); document.getElementById('tttMsg').textContent = 'You win! 🎉'; }
  else { sfx.lose(); document.getElementById('tttMsg').textContent = 'Computer wins this time — try again!'; }
}

document.getElementById('tttRestart').addEventListener('click', initTTT);

/* ============ MEMORY MATCH ============ */
const MEM_EMOJIS = ['🐶','🐱','🐸','🦊','🐼','🦁','🐵','🐰'];
let memCards, memFlipped, memMatched, memMoves, memLock;

function initMemory() {
  const pairs = [...MEM_EMOJIS, ...MEM_EMOJIS];
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  memCards = pairs;
  memFlipped = [];
  memMatched = new Set();
  memMoves = 0;
  memLock = false;
  document.getElementById('memMoves').textContent = 'Moves: 0';
  document.getElementById('memPairs').textContent = 'Pairs: 0 / 8';
  document.getElementById('memMsg').textContent = '';

  const grid = document.getElementById('memoryGrid');
  grid.innerHTML = '';
  memCards.forEach((emoji, idx) => {
    const cell = document.createElement('div');
    cell.className = 'memory-card';
    cell.dataset.index = idx;
    cell.addEventListener('click', () => flipMemCard(idx));
    grid.appendChild(cell);
  });
}

function flipMemCard(idx) {
  if (memLock) return;
  const cell = document.querySelector(`.memory-card[data-index="${idx}"]`);
  if (!cell || cell.classList.contains('flipped') || cell.classList.contains('matched')) return;
  if (memFlipped.length === 2) return;

  cell.classList.add('flipped');
  cell.textContent = memCards[idx];
  memFlipped.push(idx);
  sfx.flip();

  if (memFlipped.length === 2) {
    memMoves++;
    document.getElementById('memMoves').textContent = 'Moves: ' + memMoves;
    const [a,b] = memFlipped;
    if (memCards[a] === memCards[b]) {
      sfx.match();
      memMatched.add(a); memMatched.add(b);
      document.querySelector(`.memory-card[data-index="${a}"]`).classList.add('matched');
      document.querySelector(`.memory-card[data-index="${b}"]`).classList.add('matched');
      memFlipped = [];
      document.getElementById('memPairs').textContent = `Pairs: ${memMatched.size/2} / 8`;
      if (memMatched.size === memCards.length) {
        sfx.win();
        document.getElementById('memMsg').textContent = `You matched them all in ${memMoves} moves! 🎉`;
      }
    } else {
      memLock = true;
      setTimeout(() => {
        document.querySelector(`.memory-card[data-index="${a}"]`).classList.remove('flipped');
        document.querySelector(`.memory-card[data-index="${a}"]`).textContent = '';
        document.querySelector(`.memory-card[data-index="${b}"]`).classList.remove('flipped');
        document.querySelector(`.memory-card[data-index="${b}"]`).textContent = '';
        memFlipped = [];
        memLock = false;
      }, 700);
    }
  }
}

document.getElementById('memRestart').addEventListener('click', initMemory);

/* ============ SNAKE ============ */
const snakeCanvas = document.getElementById('snakeCanvas');
const sctx = snakeCanvas.getContext('2d');
const SNAKE_CELL = 20;
const SNAKE_COLS = snakeCanvas.width / SNAKE_CELL;
let snake, snakeDir, snakeNextDir, food, snakeScore, snakeBest = 0;

function initSnake() {
  snake = [{x:8,y:8},{x:7,y:8},{x:6,y:8}];
  snakeDir = {x:1,y:0};
  snakeNextDir = {x:1,y:0};
  snakeScore = 0;
  placeFood();
  drawSnake();
  document.getElementById('snakeScore').textContent = 'Score: 0';
  document.getElementById('snakeBest').textContent = 'Best: ' + snakeBest;
  document.getElementById('snakeMsg').textContent = 'Press Start to play!';
  clearInterval(intervals.snake);
  document.addEventListener('keydown', snakeKeyHandler);
}

function placeFood() {
  let ok = false;
  while (!ok) {
    food = { x: Math.floor(Math.random()*SNAKE_COLS), y: Math.floor(Math.random()*SNAKE_COLS) };
    ok = !snake.some(s => s.x === food.x && s.y === food.y);
  }
}

function drawSnake() {
  sctx.clearRect(0,0,snakeCanvas.width, snakeCanvas.height);
  sctx.fillStyle = '#eaf7f5';
  sctx.fillRect(0,0,snakeCanvas.width, snakeCanvas.height);
  sctx.font = (SNAKE_CELL-2) + 'px sans-serif';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('🍎', food.x*SNAKE_CELL + SNAKE_CELL/2, food.y*SNAKE_CELL + SNAKE_CELL/2 + 1);
  snake.forEach((seg, i) => {
    sctx.fillStyle = i === 0 ? '#442b5c' : '#AD9CDE';
    const pad = 2;
    sctx.beginPath();
    sctx.roundRect(seg.x*SNAKE_CELL+pad, seg.y*SNAKE_CELL+pad, SNAKE_CELL-pad*2, SNAKE_CELL-pad*2, 5);
    sctx.fill();
  });
}

function snakeTick() {
  snakeDir = snakeNextDir;
  const head = { x: snake[0].x + snakeDir.x, y: snake[0].y + snakeDir.y };

  if (head.x < 0 || head.y < 0 || head.x >= SNAKE_COLS || head.y >= SNAKE_COLS || snake.some(s => s.x === head.x && s.y === head.y)) {
    sfx.crash();
    clearInterval(intervals.snake);
    document.getElementById('snakeMsg').textContent = 'Oops! Game over — tap Start / Restart.';
    snakeBest = Math.max(snakeBest, snakeScore);
    document.getElementById('snakeBest').textContent = 'Best: ' + snakeBest;
    return;
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    sfx.eat();
    snakeScore++;
    document.getElementById('snakeScore').textContent = 'Score: ' + snakeScore;
    placeFood();
  } else {
    snake.pop();
  }
  drawSnake();
}

function snakeKeyHandler(e) {
  if (activeGame !== 'snake') return;
  const map = {
    ArrowUp:{x:0,y:-1}, ArrowDown:{x:0,y:1}, ArrowLeft:{x:-1,y:0}, ArrowRight:{x:1,y:0},
  };
  const d = map[e.key];
  if (!d) return;
  e.preventDefault();
  if (d.x === -snakeDir.x && d.y === -snakeDir.y) return;
  snakeNextDir = d;
}

function setSnakeDir(x,y) {
  if (x === -snakeDir.x && y === -snakeDir.y) return;
  snakeNextDir = {x,y};
}
document.getElementById('padUp').addEventListener('click', () => setSnakeDir(0,-1));
document.getElementById('padDown').addEventListener('click', () => setSnakeDir(0,1));
document.getElementById('padLeft').addEventListener('click', () => setSnakeDir(-1,0));
document.getElementById('padRight').addEventListener('click', () => setSnakeDir(1,0));

document.getElementById('snakeRestart').addEventListener('click', () => {
  sfx.start();
  initSnake();
  document.getElementById('snakeMsg').textContent = 'Go!';
  intervals.snake = setInterval(snakeTick, 130);
});

/* ============ WHACK-A-MOLE ============ */
let moleScore, moleTime, moleRunning, moleActiveHole, moleUpTimeoutId;

function initMole() {
  moleScore = 0;
  moleTime = 30;
  moleRunning = false;
  moleActiveHole = -1;
  document.getElementById('moleScore').textContent = 'Score: 0';
  document.getElementById('moleTime').textContent = 'Time: 30';
  document.getElementById('moleMsg').textContent = 'Tap Start to begin!';
  document.getElementById('moleRestart').textContent = 'Start';

  const grid = document.getElementById('moleGrid');
  grid.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const hole = document.createElement('div');
    hole.className = 'mole-hole';
    hole.dataset.index = i;
    hole.innerHTML = '<span class="mole">🐹</span>';
    hole.addEventListener('click', () => whackMole(i));
    grid.appendChild(hole);
  }
}

function popMole() {
  document.querySelectorAll('.mole-hole').forEach(h => h.classList.remove('up'));
  moleActiveHole = Math.floor(Math.random() * 9);
  const hole = document.querySelector(`.mole-hole[data-index="${moleActiveHole}"]`);
  hole.classList.add('up');
  const upTime = Math.max(450, 950 - moleScore * 20);
  clearTimeout(moleUpTimeoutId);
  moleUpTimeoutId = setTimeout(() => {
    hole.classList.remove('up');
    moleActiveHole = -1;
    if (moleRunning) popMole();
  }, upTime);
}

function whackMole(i) {
  if (!moleRunning) return;
  if (i === moleActiveHole) {
    sfx.pop();
    moleScore++;
    document.getElementById('moleScore').textContent = 'Score: ' + moleScore;
    document.querySelector(`.mole-hole[data-index="${i}"]`).classList.remove('up');
    moleActiveHole = -1;
    clearTimeout(moleUpTimeoutId);
    popMole();
  }
}

function startMole() {
  sfx.start();
  initMole();
  moleRunning = true;
  document.getElementById('moleMsg').textContent = 'Go! Tap the moles!';
  document.getElementById('moleRestart').textContent = 'Restart';
  popMole();
  intervals.mole = setInterval(() => {
    moleTime--;
    document.getElementById('moleTime').textContent = 'Time: ' + moleTime;
    if (moleTime <= 0) {
      clearInterval(intervals.mole);
      clearTimeout(moleUpTimeoutId);
      moleRunning = false;
      document.querySelectorAll('.mole-hole').forEach(h => h.classList.remove('up'));
      sfx.win();
      document.getElementById('moleMsg').textContent = `Time's up! Final score: ${moleScore} 🏆`;
    }
  }, 1000);
}

document.getElementById('moleRestart').addEventListener('click', startMole);
