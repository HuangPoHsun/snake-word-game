/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   letters.js — 字母生成、散佈、驗證系統
   ════════════════════════════════════════════ */

const Letters = (() => {
  let currentWord = null;      // { word, translation }
  let letterIndex = 0;         // 目前要吃第幾個字母
  let tiles = [];              // 場上所有字母方塊 [{x, y, char, isCorrect, index}]

  // 隨機產生不與蛇身重疊且避開蛇頭周圍的空格位置
  function _randomFreeCell(avoidHeadRadius = 2) {
    const cols = Config.GRID.cols;
    const rows = Config.GRID.rows;
    const head = Snake.getHead();
    const isNearHead = (x, y) => head && avoidHeadRadius > 0 &&
      (Math.abs(x - head.x) + Math.abs(y - head.y) <= avoidHeadRadius);

    let attempts = 0;
    while (attempts < 500) {
      const x = Math.floor(Math.random() * cols);
      const y = Math.floor(Math.random() * rows);
      if (Snake.occupies(x, y)) { attempts++; continue; }
      if (typeof Rival !== 'undefined' && Rival.occupies(x, y)) { attempts++; continue; }
      if (tiles.some(t => t.x === x && t.y === y)) { attempts++; continue; }
      if (isNearHead(x, y)) { attempts++; continue; }
      return { x, y };
    }
    // fallback：放寬蛇頭距離限制，找第一個空格
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const rivalHit = typeof Rival !== 'undefined' && Rival.occupies(x, y);
        if (!Snake.occupies(x, y) && !rivalHit && !tiles.some(t => t.x === x && t.y === y)) {
          return { x, y };
        }
      }
    }
    return { x: 0, y: 0 };
  }

  // 產生干擾字母（不與正確字母重複）
  function _generateDistractors(word, count) {
    const wordChars = new Set(word.toUpperCase().split(''));
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const available = alphabet.split('').filter(c => !wordChars.has(c));
    const shuffled = Levels.shuffle(available);
    return shuffled.slice(0, count);
  }

  // 設定新單字並散佈字母
  function setWord(wordObj, distractorCount) {
    currentWord = wordObj;
    letterIndex = 0;
    _layoutLetters(distractorCount);
  }

  // 散佈字母到場上（僅佈局尚未吃掉的字母與干擾字母）
  function _layoutLetters(distractorCount) {
    tiles = [];
    const word = currentWord.word.toUpperCase();

    // 尚未吃的正確字母
    for (let i = letterIndex; i < word.length; i++) {
      const pos = _randomFreeCell();
      tiles.push({ x: pos.x, y: pos.y, char: word[i], isCorrect: true, index: i });
    }

    // 干擾字母
    const distractors = _generateDistractors(currentWord.word, distractorCount);
    for (const char of distractors) {
      const pos = _randomFreeCell();
      tiles.push({ x: pos.x, y: pos.y, char, isCorrect: false, index: -1 });
    }
  }

  // 蛇頭到達某格時，檢查是否有字母
  // 回傳 'correct' | 'wrong' | null
  function checkEat(headX, headY) {
    const tile = tiles.find(t => t.x === headX && t.y === headY);
    if (!tile) return null;

    // 取得目前要吃的字母
    const targetChar = currentWord.word[letterIndex]?.toUpperCase();

    if (tile.isCorrect && tile.char === targetChar) {
      // 吃對：字母相符就算正確（不管 index，解決重複字母問題）
      tiles = tiles.filter(t => t !== tile);
      letterIndex++;
      return 'correct';
    } else {
      // 吃錯：干擾字母直接移除，尚未輪到的正確字母移往其他空位（避免卡死或中斷節奏）
      if (!tile.isCorrect) {
        tiles = tiles.filter(t => t !== tile);
      } else {
        const pos = _randomFreeCell();
        tile.x = pos.x;
        tile.y = pos.y;
      }
      return 'wrong';
    }
  }

  // 吃錯後重新排列剩餘字母位置（保留已吃對的進度）
  function reshufflePositions(distractorCount) {
    _layoutLetters(distractorCount);
  }

  // 目前單字是否全部吃完
  function isWordComplete() {
    if (!currentWord) return false;
    return letterIndex >= currentWord.word.length;
  }

  function getCurrentWord() { return currentWord; }
  function getLetterIndex() { return letterIndex; }
  function getTiles() { return tiles; }

  // 取得下一個要吃的字母（用於 HUD 和提示發光）
  function getTargetChar() {
    if (!currentWord) return '';
    return currentWord.word[letterIndex]?.toUpperCase() || '';
  }

  function clear() {
    currentWord = null;
    letterIndex = 0;
    tiles = [];
  }

  return {
    setWord, checkEat, reshufflePositions, isWordComplete,
    getCurrentWord, getLetterIndex, getTiles, getTargetChar, clear,
  };
})();
