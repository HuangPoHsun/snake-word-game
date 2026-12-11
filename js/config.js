/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   config.js — 蛇蛇單字冒險：遊戲參數設定
   ════════════════════════════════════════════ */

const Config = (() => {
  // 地圖格子
  const GRID = {
    cols: 14,
    rows: 19,
    cellSize: 0,  // 動態計算
  };

  // HUD 高度（像素，動態計算後覆寫）
  let HUD_HEIGHT = 100;

  // 蛇
  const SNAKE = {
    initLength: 3,
    initDirection: 'up',
  };

  // 生命
  const LIVES = {
    max: 3,
  };

  // 難度對應（Level → 移動速度、干擾字母數）
  // 移動間隔 ms/格（調校為流暢不卡頓的節奏）
  function getMoveInterval(level) {
    if (level <= 3) return Math.max(220, 260 - (level - 1) * 20);
    if (level <= 6) return Math.max(175, 205 - (level - 4) * 15);
    if (level <= 9) return Math.max(145, 165 - (level - 7) * 10);
    return 130;
  }

  // 干擾字母數量
  function getDistractorCount(level) {
    if (level <= 2) return 2;
    if (level <= 4) return 3;
    if (level <= 6) return 4;
    return 5;
  }

  // Level → 單字庫難度
  function getWordLevel(level) {
    if (level <= 3) return 'elementary';
    if (level <= 6) return 'middle';
    if (level <= 9) return 'high';
    if (level <= 12) return 'toeic600';
    return 'toeic999';
  }

  // 每關單字數
  const WORDS_PER_LEVEL = 5;

  // 單字預覽時間（毫秒）
  const PREVIEW_DURATION = 3000;

  // 吃錯後無敵時間（毫秒）
  const INVINCIBLE_DURATION = 1500;

  // 難度模式
  const DIFFICULTY = {
    EASY: 'easy',     // 目標字母發光
    HARD: 'hard',     // 無提示
  };

  // 控制模式
  const CONTROL = {
    SWIPE: 'swipe',
    DPAD: 'dpad',
  };

  // 顏色
  const COLORS = {
    bgLight: '#a8e6a3',
    bgDark: '#8fd88a',
    snakeHead: '#5b6abf',
    snakeBody: '#4a58a0',
    snakeEye: '#fff',
    snakePupil: '#2c3e50',
    letterBg: '#fff',
    letterBorder: '#3498db',
    letterText: '#2c3e50',
    hudBg: 'rgba(0,0,0,0.75)',
    hudText: '#fff',
    heartFull: '#e74c3c',
    heartEmpty: '#555',
    comboText: '#f1c40f',
    glowColor: 'rgba(46,204,113,0.6)',
  };

  // 蛇蛇造型定義（依累計學會單字數解鎖）
  const SKINS = [
    { id: 'classic', name: '💙 冒險藍蛇', unlockWords: 0,  head: '#4f7cff', bodyA: '#3b62d9', bodyB: '#5e88ff' },
    { id: 'emerald', name: '💚 森林青蛇', unlockWords: 5,  head: '#2ecc71', bodyA: '#27ae60', bodyB: '#58d68d' },
    { id: 'panda',   name: '🐼 熊貓蛇',   unlockWords: 15, head: '#f5f6fa', bodyA: '#2f3640', bodyB: '#f5f6fa' },
    { id: 'golden',  name: '👑 黃金龍蛇', unlockWords: 30, head: '#f1c40f', bodyA: '#f39c12', bodyB: '#f9e79f' },
  ];

  // localStorage key
  const STORAGE_KEY = 'snake_word_adventure_v1';

  return {
    GRID, SNAKE, LIVES, WORDS_PER_LEVEL, PREVIEW_DURATION,
    INVINCIBLE_DURATION, DIFFICULTY, CONTROL, COLORS, SKINS, STORAGE_KEY,
    getMoveInterval, getDistractorCount, getWordLevel,
    get HUD_HEIGHT() { return HUD_HEIGHT; },
    set HUD_HEIGHT(v) { HUD_HEIGHT = v; },
  };
})();
