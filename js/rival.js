/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   rival.js — 搶字競速 AI 對手蛇
   ════════════════════════════════════════════ */

const Rival = (() => {
  let body = [];
  let prevBody = [];
  let direction = 'down';
  let growing = false;
  let score = 0;
  let wordsWon = 0;
  let lastTargetKey = '';
  let hesitateSteps = 0;

  const DIR = {
    up:    { x: 0, y: -1 },
    down:  { x: 0, y: 1 },
    left:  { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };
  const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

  function resetStats() {
    score = 0;
    wordsWon = 0;
  }

  function init() {
    body = [
      { x: 2, y: 2 },
      { x: 2, y: 1 },
      { x: 2, y: 0 },
    ];
    prevBody = body.map(s => ({ ...s }));
    direction = 'down';
    growing = false;
    lastTargetKey = '';
    hesitateSteps = 2;
  }

  function _wrap(x, y) {
    const cols = Config.GRID.cols;
    const rows = Config.GRID.rows;
    return {
      x: (x + cols) % cols,
      y: (y + rows) % rows,
    };
  }

  function _wrapDist(ax, ay, bx, by) {
    const cols = Config.GRID.cols;
    const rows = Config.GRID.rows;
    const dx = Math.min(Math.abs(ax - bx), cols - Math.abs(ax - bx));
    const dy = Math.min(Math.abs(ay - by), rows - Math.abs(ay - by));
    return dx + dy;
  }

  // 尋找最近的目標字母並決定下一步方向
  function chooseDirection(tiles, targetChar, playerBody) {
    if (!body.length) return;
    const head = body[0];
    const targetKey = `${targetChar}|${tiles.length}`;
    if (targetKey !== lastTargetKey) {
      lastTargetKey = targetKey;
      hesitateSteps = 1; // 換新目標時模擬找字猶豫 1 步
    }

    const targetTiles = tiles.filter(t => t.isCorrect && t.char === targetChar);

    // 找離 AI 蛇頭最近的目標字母
    let bestTarget = null;
    let bestDist = Infinity;
    for (const t of targetTiles) {
      const d = _wrapDist(head.x, head.y, t.x, t.y);
      if (d < bestDist) {
        bestDist = d;
        bestTarget = t;
      }
    }

    const checkSelf = growing ? body : body.slice(0, -1);
    const candidates = [];

    for (const dirName of ['up', 'down', 'left', 'right']) {
      if (OPPOSITE[dirName] === direction) continue;
      const d = DIR[dirName];
      const next = _wrap(head.x + d.x, head.y + d.y);

      const hitsSelf = checkSelf.some(s => s.x === next.x && s.y === next.y);
      const hitsPlayer = playerBody.some(s => s.x === next.x && s.y === next.y);
      if (hitsSelf || hitsPlayer) continue;

      const tileAtNext = tiles.find(t => t.x === next.x && t.y === next.y);
      const isWrongTile = tileAtNext && !(tileAtNext.isCorrect && tileAtNext.char === targetChar);

      let cost = bestTarget ? _wrapDist(next.x, next.y, bestTarget.x, bestTarget.y) : 0;
      if (isWrongTile) cost += 100; // 盡量避開非目標字母
      candidates.push({ dir: dirName, cost });
    }

    if (candidates.length === 0) return;
    candidates.sort((a, b) => a.cost - b.cost);

    // 猶豫期：優先維持原方向或隨機安全方向（不立刻直線衝向目標）
    if (hesitateSteps > 0) {
      hesitateSteps--;
      const straight = candidates.find(c => c.dir === direction && c.cost < 50);
      if (straight) { direction = straight.dir; return; }
      if (candidates.length > 1 && candidates[1].cost < 50) { direction = candidates[1].dir; return; }
    }

    // 25% 機率走次佳步，讓節奏更自然且玩家有機會超車
    if (candidates.length > 1 && candidates[1].cost < 50 && Math.random() < 0.25) {
      direction = candidates[1].dir;
    } else {
      direction = candidates[0].dir;
    }
  }

  function move(playerBody) {
    const d = DIR[direction];
    const head = _wrap(body[0].x + d.x, body[0].y + d.y);

    const checkSelf = growing ? body : body.slice(0, -1);
    if (checkSelf.some(s => s.x === head.x && s.y === head.y)) {
      return { head, collision: 'self' };
    }
    if (playerBody.some(s => s.x === head.x && s.y === head.y)) {
      return { head, collision: 'player' };
    }

    prevBody = body.map(s => ({ ...s }));
    body.unshift(head);
    if (growing) growing = false;
    else body.pop();

    return { head, collision: null };
  }

  function grow() { growing = true; }
  function addLetterScore() { score += 10; }
  function addWordWin() { score += 50; wordsWon++; }

  function occupies(x, y) { return body.some(s => s.x === x && s.y === y); }
  function getBody() { return body; }
  function getPrevBody() { return prevBody; }
  function getDirection() { return direction; }
  function getScore() { return score; }
  function getWordsWon() { return wordsWon; }

  return {
    resetStats, init, chooseDirection, move, grow,
    addLetterScore, addWordWin, occupies,
    getBody, getPrevBody, getDirection, getScore, getWordsWon,
  };
})();
