/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   scoring.js — 計分與 Combo 系統
   ════════════════════════════════════════════ */

const Scoring = (() => {
  let score = 0;
  let combo = 0;          // 連續完成的單字數（不含目前正在拼的）
  let maxCombo = 0;
  let wordsCompleted = 0;

  function reset() {
    score = 0;
    combo = 0;
    maxCombo = 0;
    wordsCompleted = 0;
  }

  // combo 倍率
  function getMultiplier() {
    if (combo >= 5) return 3;
    if (combo >= 4) return 2.5;
    if (combo >= 3) return 2;
    if (combo >= 2) return 1.5;
    return 1;
  }

  // 吃對一個字母 +10
  function onCorrectLetter() {
    score += 10;
  }

  // 完成一個單字 +50 × combo 倍率
  function onWordComplete() {
    combo++;
    if (combo > maxCombo) maxCombo = combo;
    wordsCompleted++;
    const bonus = Math.floor(50 * getMultiplier());
    score += bonus;
    return bonus;
  }

  // 過關獎勵 +200
  function onLevelClear() {
    score += 200;
  }

  // 吃錯字母 → combo 歸零
  function onWrongLetter() {
    combo = 0;
  }

  // 撞牆/自撞 → combo 歸零
  function onCollision() {
    combo = 0;
  }

  // 額外加分（道具雙倍等，不影響 combo 與完成數）
  function addBonus(pts) {
    score += pts;
  }

  function getScore() { return score; }
  function getCombo() { return combo; }
  function getMaxCombo() { return maxCombo; }
  function getWordsCompleted() { return wordsCompleted; }

  return {
    reset, getMultiplier,
    onCorrectLetter, onWordComplete, onLevelClear,
    onWrongLetter, onCollision, addBonus,
    getScore, getCombo, getMaxCombo, getWordsCompleted,
  };
})();
