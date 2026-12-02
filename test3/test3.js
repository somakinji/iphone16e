const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

let score = 0;
let isGameRunning = false; // ゲームが進行中かどうかのフラグ

// プレイヤー設定
const player = {
  x: 140,
  y: 360,
  width: 60,
  height: 15,
  speed: 6
};

// ターゲット設定
const target = {
  x: Math.random() * (canvas.width - 20),
  y: 0,
  size: 20,
  speed: 3
};

// 操作状態の設定
const move = { left: false, right: false };

// --- 1. PCキーボード操作 ---
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") move.left = true;
  if (e.key === "ArrowRight") move.right = true;
});
document.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft") move.left = false;
  if (e.key === "ArrowRight") move.right = false;
});

// --- 2. 下部ボタンのタッチ＆クリック操作 ---
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

leftBtn.addEventListener("touchstart", (e) => { e.preventDefault(); move.left = true; }, { passive: false });
leftBtn.addEventListener("touchend", () => { move.left = false; });
leftBtn.addEventListener("touchcancel", () => { move.left = false; });
leftBtn.addEventListener("mousedown", () => { move.left = true; });
leftBtn.addEventListener("mouseup", () => { move.left = false; });

rightBtn.addEventListener("touchstart", (e) => { e.preventDefault(); move.right = true; }, { passive: false });
rightBtn.addEventListener("touchend", () => { move.right = false; });
rightBtn.addEventListener("touchcancel", () => { move.right = false; });
rightBtn.addEventListener("mousedown", () => { move.right = true; });
rightBtn.addEventListener("mouseup", () => { move.right = false; });

// --- 3. ゲーム画面（キャンバス）の直接タッチ＆クリック操作 ---
function handleCanvasInput(clientX) {
  const rect = canvas.getBoundingClientRect();
  const touchX = clientX - rect.left; // キャンバス内のX座標を取得
  if (touchX < rect.width / 2) {
    move.left = true;
    move.right = false;
  } else {
    move.right = true;
    move.left = false;
  }
}

function stopCanvasInput() {
  move.left = false;
  move.right = false;
}

// スマホの画面直接タッチ
canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  if (e.touches.length > 0) handleCanvasInput(e.touches[0].clientX);
}, { passive: false });

canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  if (e.touches.length > 0) handleCanvasInput(e.touches[0].clientX);
}, { passive: false });

canvas.addEventListener("touchend", stopCanvasInput);
canvas.addEventListener("touchcancel", stopCanvasInput);

// PCでの画面直接クリック
canvas.addEventListener("mousedown", (e) => handleCanvasInput(e.clientX));
canvas.addEventListener("mouseup", stopCanvasInput);
canvas.addEventListener("mouseleave", stopCanvasInput);

// --- 4. ゲームの開始・リセット処理 ---
function startGame() {
  score = 0;
  scoreDisplay.textContent = score;
  player.x = (canvas.width - player.width) / 2;
  move.left = false;
  move.right = false;
  resetTarget();

  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  isGameRunning = true;
  gameLoop();
}

// スタート・リスタートボタンのイベント（クリック＆タッチ両対応）
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

// --- 5. メインのゲームループ ---
function gameLoop() {
  if (!isGameRunning) return; // ゲームオーバー時はループを停止

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // パドルの移動
  if (move.left && player.x > 0) {
    player.x -= player.speed;
  }
  if (move.right && player.x + player.width < canvas.width) {
    player.x += player.speed;
  }

  // ターゲットの落下
  target.y += target.speed;

  // キャッチ成功時の判定
  if (
    target.x < player.x + player.width &&
    target.x + target.size > player.x &&
    target.y < player.y + player.height &&
    target.y + target.size > player.y
  ) {
    score += 10;
    scoreDisplay.textContent = score;
    resetTarget();
  }

  // 取り逃がし（画面下に到達）の判定
  if (target.y > canvas.height) {
    score -= 10; // 得点をマイナスする
    scoreDisplay.textContent = score;

    // 得点がマイナス（0未満）になったらゲームオーバー
    if (score < 0) {
      isGameRunning = false;
      gameOverScreen.classList.remove("hidden");
      drawObjects(); // 最後の状態を描画して終了
      return;
    }
    resetTarget();
  }

  drawObjects();
  requestAnimationFrame(gameLoop);
}

function drawObjects() {
  ctx.fillStyle = "#0077b6";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  ctx.fillStyle = "#e63946";
  ctx.fillRect(target.x, target.y, target.size, target.size);
}

function resetTarget() {
  target.x = Math.random() * (canvas.width - target.size);
  target.y = 0;
}

// 初期画面の描画
drawObjects();
