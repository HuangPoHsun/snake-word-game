/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   snake.js — 蛇核心邏輯
   ════════════════════════════════════════════ */

const Snake = (() => {
  let body = [];        // [{x, y}, ...] head = body[0]
  let prevBody = [];    // 上一步蛇身位置（用於 60fps 平滑插值）
  let direction = 'up';
  let dirQueue = [];    // 方向輸入佇列（最多 2 步，解決快速連按吃鍵）
  let growing = false;
  const MAX_DIR_QUEUE = 2;

  // 方向向量
  const DIR = {
    up:    { x: 0, y: -1 },
    down:  { x: 0, y: 1 },
    left:  { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  // 反方向（禁止 180 度轉彎）
  const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

  function init() {
    const cx = Math.floor(Config.GRID.cols / 2);
    const cy = Math.floor(Config.GRID.rows * 0.7);
    body = [];
    for (let i = 0; i < Config.SNAKE.initLength; i++) {
      body.push({ x: cx, y: cy + i });
    }
    direction = Config.SNAKE.initDirection;
    dirQueue = [];
    growing = false;
    prevBody = body.map(s => ({ ...s }));
  }

  // 重置蛇到初始長度（撞牆/自撞後）
  function resetToInit() {
    const cx = Math.floor(Config.GRID.cols / 2);
    const cy = Math.floor(Config.GRID.rows * 0.7);
    body = [];
    for (let i = 0; i < Config.SNAKE.initLength; i++) {
      body.push({ x: cx, y: cy + i });
    }
    direction = Config.SNAKE.initDirection;
    dirQueue = [];
    growing = false;
    prevBody = body.map(s => ({ ...s }));
  }

  function setDirection(dir) {
    const lastDir = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : direction;
    if (dir === lastDir || OPPOSITE[dir] === lastDir) return; // 禁止同向重複或 180 度反向
    if (dirQueue.length < MAX_DIR_QUEUE) {
      dirQueue.push(dir);
    }
  }

  // 移動一步，回傳 { head, ate, collision }
  function move() {
    if (dirQueue.length > 0) {
      direction = dirQueue.shift();
    }
    const d = DIR[direction];
    const head = { x: body[0].x + d.x, y: body[0].y + d.y };

    // 穿越牆壁（從另一邊出現）
    if (head.x < 0) head.x = Config.GRID.cols - 1;
    else if (head.x >= Config.GRID.cols) head.x = 0;
    if (head.y < 0) head.y = Config.GRID.rows - 1;
    else if (head.y >= Config.GRID.rows) head.y = 0;

    // 撞自己（檢查除了尾巴以外的身體，因為尾巴會移走）
    const checkBody = growing ? body : body.slice(0, -1);
    for (const seg of checkBody) {
      if (seg.x === head.x && seg.y === head.y) {
        return { head, collision: 'self' };
      }
    }

    // 正常移動：先記錄移動前位置供插值繪製
    prevBody = body.map(s => ({ ...s }));
    body.unshift(head);
    if (growing) {
      growing = false;
    } else {
      body.pop();
    }

    return { head, collision: null };
  }

  function grow() {
    growing = true;
  }

  function getBody() { return body; }
  function getPrevBody() { return prevBody; }
  function getHead() { return body[0]; }
  function getDirection() { return direction; }

  // 檢查某格是否被蛇佔據
  function occupies(x, y) {
    return body.some(s => s.x === x && s.y === y);
  }

  return { init, resetToInit, setDirection, move, grow, getBody, getPrevBody, getHead, getDirection, occupies };
})();
