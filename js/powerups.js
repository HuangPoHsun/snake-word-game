/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   powerups.js — 棋盤限時特殊道具系統
   ════════════════════════════════════════════ */

const Powerups = (() => {
  let item = null; // { x, y, type, ttl }
  let spawnTimer = 10000;
  let doubleTimer = 0;
  let slowTimer = 0;
  let freezeTimer = 0;

  const TYPES = {
    double: { id: 'double', label: '2X 積分', color: '#f1c40f', duration: 10000 },
    slow:   { id: 'slow',   label: '減速',    color: '#2ecc71', duration: 6000 },
    freeze: { id: 'freeze', label: '冰凍',    color: '#00d2d3', duration: 3500 },
  };

  function reset() {
    item = null;
    spawnTimer = 10000;
    doubleTimer = 0;
    slowTimer = 0;
    freezeTimer = 0;
  }

  function _findFreeCell() {
    const cols = Config.GRID.cols;
    const rows = Config.GRID.rows;
    const tiles = Letters.getTiles();
    for (let i = 0; i < 200; i++) {
      const x = Math.floor(Math.random() * cols);
      const y = Math.floor(Math.random() * rows);
      if (Snake.occupies(x, y)) continue;
      if (typeof Rival !== 'undefined' && Rival.occupies(x, y)) continue;
      if (tiles.some(t => t.x === x && t.y === y)) continue;
      return { x, y };
    }
    return null;
  }

  function update(dt, isVsAi) {
    if (doubleTimer > 0) doubleTimer = Math.max(0, doubleTimer - dt);
    if (slowTimer > 0) slowTimer = Math.max(0, slowTimer - dt);
    if (freezeTimer > 0) freezeTimer = Math.max(0, freezeTimer - dt);

    if (item) {
      item.ttl -= dt;
      if (item.ttl <= 0) item = null;
      return;
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = 14000;
      const pos = _findFreeCell();
      if (!pos) return;
      const pool = isVsAi ? ['double', 'slow', 'freeze'] : ['double', 'slow'];
      const type = pool[Math.floor(Math.random() * pool.length)];
      item = { x: pos.x, y: pos.y, type, ttl: 9000 };
    }
  }

  // 檢查蛇頭是否吃到道具，回傳道具類型或 null
  function checkEat(headX, headY) {
    if (!item || item.x !== headX || item.y !== headY) return null;
    const type = item.type;
    item = null;
    if (type === 'double') doubleTimer = TYPES.double.duration;
    else if (type === 'slow') slowTimer = TYPES.slow.duration;
    else if (type === 'freeze') freezeTimer = TYPES.freeze.duration;
    return TYPES[type];
  }

  function getItem() { return item; }
  function isDoubleActive() { return doubleTimer > 0; }
  function isSlowActive() { return slowTimer > 0; }
  function isFreezeActive() { return freezeTimer > 0; }

  function getActiveBadges() {
    const badges = [];
    if (doubleTimer > 0) badges.push(`2X ${Math.ceil(doubleTimer / 1000)}s`);
    if (slowTimer > 0) badges.push(`SLOW ${Math.ceil(slowTimer / 1000)}s`);
    if (freezeTimer > 0) badges.push(`ICE ${Math.ceil(freezeTimer / 1000)}s`);
    return badges;
  }

  return {
    reset, update, checkEat, getItem,
    isDoubleActive, isSlowActive, isFreezeActive, getActiveBadges, TYPES,
  };
})();
