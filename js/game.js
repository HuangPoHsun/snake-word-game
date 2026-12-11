/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   game.js — 主引擎：遊戲循環、關卡、狀態管理
   ════════════════════════════════════════════ */

const Game = (() => {
  let canvas, ctx;
  let dpr = 1;  // devicePixelRatio

  // 遊戲狀態
  const STATE = {
    MENU: 'menu',
    SETTINGS: 'settings',
    HELP: 'help',
    LEVEL_SELECT: 'level_select',  // 單字難度選擇
    SKIN_SELECT: 'skin_select',    // 蛇蛇造型選擇
    PREVIEW: 'preview',
    PLAYING: 'playing',
    PAUSE: 'pause',
    WORD_COMPLETE: 'word_complete',
    LEVEL_CLEAR: 'level_clear',
    WRONG_COUNTDOWN: 'wrong_countdown',  // 吃錯後倒數
    SPELLING: 'spelling',                // 完成單字拼讀中
    GAME_OVER: 'game_over',
  };

  let state = STATE.MENU;
  let level = 1;
  let lives = 3;
  let wordQueue = [];
  let usedWords = new Set();
  let moveTimer = 0;
  let lastTime = 0;
  let previewTimer = 0;
  let wordCompleteTimer = 0;
  let levelClearTimer = 0;
  let invincibleTimer = 0;
  let wrongCountdownTimer = 0;
  let spellingState = null;  // { word, charIndex, phaseTimer, phase }
  let selectedWordLevel = 'elementary';  // 玩家選擇的單字難度
  let _lastTouchTime = 0;  // 觸控時間戳，用來忽略瀏覽器在 touchend 後合成的 click 事件（避免暫停被立刻取消）
  let highScores = {};     // 各難度最高分紀錄
  let isNewRecord = false; // 本局是否破紀錄
  let missedWords = [];    // 本局吃錯或碰撞過的單字清單 [{ word, translation }]
  let gameMode = 'solo';   // 'solo' | 'listening' | 'vs_ai'
  let rivalMoveTimer = 0;
  let selectedSkin = 'classic';
  let totalWordsLearned = 0;
  let wrongHistory = [];   // 跨場次錯題紀錄 [{ word, translation }]
  let movedByKey = false;  // 防止同一週期內按鍵重複觸發連跳兩格

  // 設定
  let settings = {
    difficulty: Config.DIFFICULTY.EASY,
    control: Config.CONTROL.SWIPE,
    muted: false,
  };

  function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    Scene3D.init();
    _resize();
    window.addEventListener('resize', _resize);

    UI.init(canvas, ctx);
    Audio.initVoices();
    Audio.preload();
    _loadSettings();
    Scene3D.setSkin(selectedSkin);
    Scene3D.setBiome(1);

    canvas.addEventListener('click', _handleClick);
    canvas.addEventListener('touchend', _handleTouchClick);

    Controls.init(_onDirection, _onPause, _onConfirm, _onSpeak);
    Controls.setMode(settings.control);

    requestAnimationFrame(_loop);
  }

  // ── HiDPI 處理 ──
  function _resize() {
    dpr = window.devicePixelRatio || 1;
    const container = document.getElementById('game-container');
    const maxW = Math.min(window.innerWidth, 800);
    const maxH = window.innerHeight;
    // 先用寬度算 cellSize，若總高超出 viewport 就改用高度反推（避免 CSS max-height 壓扁畫面）
    let cellSize = Math.floor(maxW / Config.GRID.cols);
    const totalUnits = Config.GRID.rows + 3.5;  // 棋盤 19 行 + HUD 占 3.5 格
    if (cellSize * totalUnits > maxH) {
      cellSize = Math.floor(maxH / totalUnits);
    }
    Config.GRID.cellSize = cellSize;
    Config.HUD_HEIGHT = Math.floor(cellSize * 3.5);

    const logicalW = cellSize * Config.GRID.cols;
    const logicalH = Config.HUD_HEIGHT + cellSize * Config.GRID.rows;

    // canvas 內部解析度 = 邏輯尺寸 × dpr
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;

    // CSS 顯示尺寸 = 邏輯尺寸
    canvas.style.width = logicalW + 'px';
    canvas.style.height = logicalH + 'px';

    container.style.width = logicalW + 'px';

    // 縮放 context 讓繪圖程式碼不需要管 dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    Scene3D.resize(logicalW, logicalH);
  }

  // 取得邏輯尺寸（給 UI 用）
  function _logicalW() { return canvas.width / dpr; }
  function _logicalH() { return canvas.height / dpr; }

  // ── 遊戲循環 ──
  function _loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = timestamp - lastTime;
    lastTime = timestamp;
    _update(dt);
    _render(dt);
    requestAnimationFrame(_loop);
  }

  function _update(dt) {
    if (state === STATE.PREVIEW) {
      previewTimer -= dt;
      if (previewTimer <= 0) state = STATE.PLAYING;
      return;
    }
    if (state === STATE.WORD_COMPLETE) {
      wordCompleteTimer -= dt;
      if (wordCompleteTimer <= 0) {
        const word = Letters.getCurrentWord();
        Audio.playWordComplete();
        if (Scoring.getCombo() >= 2) Audio.playComboUp();
        state = STATE.SPELLING;
        spellingState = {
          word: word,
          chars: word.word.toUpperCase().split(''),
          charIndex: 0,
          phase: 'letters',
          phaseTimer: 800,
        };
      }
      return;
    }
    if (state === STATE.LEVEL_CLEAR) {
      levelClearTimer -= dt;
      if (levelClearTimer <= 0) {
        level++;
        Scene3D.setBiome('random');
        Snake.resetToInit();
        if (gameMode === 'vs_ai') Rival.init();
        _startLevel();
      }
      return;
    }
    if (state === STATE.WRONG_COUNTDOWN) {
      wrongCountdownTimer -= dt;
      if (wrongCountdownTimer <= 0) {
        state = STATE.PLAYING;
      }
      return;
    }
    if (state === STATE.SPELLING) {
      _updateSpelling(dt);
      return;
    }
    if (state !== STATE.PLAYING) return;

    if (invincibleTimer > 0) invincibleTimer -= dt;
    Powerups.update(dt, gameMode === 'vs_ai');

    moveTimer += dt;
    const baseInterval = Config.getMoveInterval(level);
    const interval = Powerups.isSlowActive() ? Math.floor(baseInterval * 1.45) : baseInterval;
    if (moveTimer >= interval) {
      moveTimer -= interval;
      movedByKey = false;
      _moveSnake();
    }

    if (gameMode === 'vs_ai' && state === STATE.PLAYING && !Powerups.isFreezeActive()) {
      const rivalInterval = _getRivalInterval(level, baseInterval);
      rivalMoveTimer += dt;
      if (rivalMoveTimer >= rivalInterval) {
        rivalMoveTimer -= rivalInterval;
        _moveRival();
      }
    }
  }

  function _getRivalInterval(lv, baseInterval) {
    if (lv <= 3) return Math.floor(baseInterval * 1.6);
    if (lv <= 6) return Math.floor(baseInterval * 1.4);
    return Math.floor(baseInterval * 1.25);
  }

  function _handlePlayerCollision() {
    lives--;
    Scoring.onCollision();
    Audio.playCollision();
    UI.triggerShake();
    Scene3D.triggerSnakeMood('dizzy', 900);
    Scene3D.spawnParticles(Snake.getHead().x, Snake.getHead().y, '#e74c3c', 22);
    Scene3D.spawnShockwave(Snake.getHead().x, Snake.getHead().y, '#e74c3c');

    if (lives <= 0) {
      state = STATE.GAME_OVER;
      _recordMissedWord(Letters.getCurrentWord());
      _updateHighScore();
      if (window.NickBlogProgress) {
        window.NickBlogProgress.record('snake-word-game', { event: 'result', score: Scoring.getScore(), level });
      }
      Audio.stopBgm();
      Audio.playGameOver();
      return;
    }
    Snake.resetToInit();
    invincibleTimer = Config.INVINCIBLE_DURATION;
    moveTimer = 0;
  }

  function _moveSnake() {
    const result = Snake.move();

    if (result.collision) {
      _handlePlayerCollision();
      return;
    }

    const head = result.head;
    // VS AI 模式：玩家撞到對手蛇身
    if (gameMode === 'vs_ai' && invincibleTimer <= 0 && Rival.occupies(head.x, head.y)) {
      _handlePlayerCollision();
      return;
    }
    const pu = Powerups.checkEat(head.x, head.y);
    if (pu) {
      Audio.playComboUp();
      Scene3D.triggerSnakeMood('happy', 700);
      Scene3D.spawnParticles(head.x, head.y, pu.color, 20);
      Scene3D.spawnShockwave(head.x, head.y, pu.color);
    }

    const eatResult = Letters.checkEat(head.x, head.y);

    if (eatResult === 'correct') {
      Snake.grow();
      Scoring.onCorrectLetter();
      if (Powerups.isDoubleActive()) Scoring.addBonus(10);
      if (gameMode === 'listening') Scoring.addBonus(5);
      Scene3D.triggerSnakeMood('happy', 700);
      Scene3D.spawnParticles(head.x, head.y, '#2ecc71', 16);
      Scene3D.spawnShockwave(head.x, head.y, '#2ecc71');

      // 念出剛吃到的字母（用小寫避免 TTS 念成 "capital X"）
      const eatenChar = Letters.getCurrentWord().word[Letters.getLetterIndex() - 1];
      if (eatenChar) Audio.speak(eatenChar.toLowerCase());

      if (Letters.isWordComplete()) {
        const doneWord = Letters.getCurrentWord();
        const bonus = Scoring.onWordComplete();
        if (Powerups.isDoubleActive()) Scoring.addBonus(bonus);
        if (gameMode === 'listening') Scoring.addBonus(Math.floor(bonus * 0.5));
        usedWords.add(doneWord.word);
        if (selectedWordLevel === 'wrong_review') {
          wrongHistory = wrongHistory.filter(w => w.word !== doneWord.word);
        }
        totalWordsLearned++;
        _saveSettings();
        Scene3D.spawnParticles(head.x, head.y, '#f1c40f', 28);
        // 延遲進入拼讀模式，等最後一個字母念完（由 _update 計時轉換，避免 setTimeout 狀態競爭）
        state = STATE.WORD_COMPLETE;
        wordCompleteTimer = 1200;
      }
    } else if (eatResult === 'wrong' && invincibleTimer <= 0) {
      Scoring.onWrongLetter();
      Audio.playWrong();
      UI.triggerShake();
      Scene3D.triggerSnakeMood('dizzy', 900);
      Scene3D.spawnParticles(head.x, head.y, '#e74c3c', 20);
      Scene3D.spawnShockwave(head.x, head.y, '#e74c3c');
      _recordMissedWord(Letters.getCurrentWord());
      // 不瞬移回起點、不卡畫面倒數，直接給予短暫無敵閃爍保護並繼續遊玩
      invincibleTimer = Config.INVINCIBLE_DURATION;
    }
  }

  // ── AI 對手蛇移動 ──
  function _moveRival() {
    Rival.chooseDirection(Letters.getTiles(), Letters.getTargetChar(), Snake.getBody());
    const res = Rival.move(Snake.getBody());
    if (res.collision) {
      Scene3D.spawnParticles(res.head.x, res.head.y, '#ff6b35', 14);
      Rival.init();
      return;
    }

    const eatResult = Letters.checkEat(res.head.x, res.head.y);
    if (eatResult === 'correct') {
      Rival.grow();
      Rival.addLetterScore();
      Scene3D.spawnParticles(res.head.x, res.head.y, '#ff6b35', 16);

      const eatenChar = Letters.getCurrentWord().word[Letters.getLetterIndex() - 1];
      if (eatenChar) Audio.speak(eatenChar.toLowerCase());

      if (Letters.isWordComplete()) {
        Rival.addWordWin();
        Scoring.onWrongLetter(); // 對手搶先完成，玩家 combo 歸零
        Scene3D.spawnParticles(res.head.x, res.head.y, '#ff6b35', 28);
        state = STATE.WORD_COMPLETE;
        wordCompleteTimer = 1200;
      }
    } else if (eatResult === 'wrong') {
      Scene3D.spawnParticles(res.head.x, res.head.y, '#e74c3c', 12);
      Rival.init();
    }
  }

  // ── 關卡管理 ──
  function _startGame() {
    if (window.NickBlogProgress) window.NickBlogProgress.record('snake-word-game', { event: 'start' });
    level = 1;
    lives = Config.LIVES.max;
    invincibleTimer = 0;
    spellingState = null;
    isNewRecord = false;
    missedWords = [];
    usedWords.clear();
    Scoring.reset();
    Powerups.reset();
    Snake.init();
    Scene3D.setBiome('random');
    Scene3D.setSkin(selectedSkin);
    if (gameMode === 'vs_ai') {
      Rival.resetStats();
      Rival.init();
      rivalMoveTimer = 0;
    }
    Audio.playBgm();
    _startLevel();
  }

  function _startLevel() {
    // 錯題特訓模式直接從 wrongHistory 抽題；漸進模式依關卡自動提升難度
    let allWords;
    if (selectedWordLevel === 'wrong_review' && wrongHistory.length > 0) {
      allWords = Levels.shuffle(wrongHistory);
    } else {
      const targetLevel = selectedWordLevel === 'progressive'
        ? Config.getWordLevel(level)
        : selectedWordLevel;
      allWords = Levels.getWords(targetLevel);
    }
    const available = allWords.filter(w => !usedWords.has(w.word));
    wordQueue = available.slice(0, Config.WORDS_PER_LEVEL);

    // 若未答對過的單字不足一關，優先出完剩餘新字，再重置已答對紀錄補齊
    if (wordQueue.length < Config.WORDS_PER_LEVEL) {
      const picked = new Set(wordQueue.map(w => w.word));
      usedWords.clear();
      const refillPool = (selectedWordLevel === 'wrong_review' && wrongHistory.length > 0)
        ? Levels.shuffle(wrongHistory)
        : Levels.getWords(selectedWordLevel === 'progressive' ? Config.getWordLevel(level) : selectedWordLevel);
      const refill = refillPool.filter(w => !picked.has(w.word));
      wordQueue = wordQueue.concat(refill.slice(0, Config.WORDS_PER_LEVEL - wordQueue.length));
    }

    _showNextWord();
  }

  function _showNextWord() {
    if (wordQueue.length === 0) {
      Scoring.onLevelClear();
      if (window.NickBlogProgress) {
        window.NickBlogProgress.record('snake-word-game', { event: 'complete', score: Scoring.getScore(), level });
      }
      Audio.playLevelClear();
      Scene3D.spawnFireworks();
      state = STATE.LEVEL_CLEAR;
      levelClearTimer = 1500;
      return;
    }
    const word = wordQueue.shift();
    Letters.setWord(word, Config.getDistractorCount(level));
    // 預覽：英文 + 中文發音
    Audio.speakWithChinese(word.word, word.translation);
    state = STATE.PREVIEW;
    previewTimer = Config.PREVIEW_DURATION;
  }

  // 拼讀狀態更新
  function _updateSpelling(dt) {
    if (!spellingState) return;
    spellingState.phaseTimer -= dt;
    if (spellingState.phaseTimer > 0) return;

    if (spellingState.phase === 'letters') {
      // 念出當前字母
      if (spellingState.charIndex < spellingState.chars.length) {
        Audio.speak(spellingState.chars[spellingState.charIndex].toLowerCase());
        spellingState.charIndex++;
        spellingState.phaseTimer = 750; // 留足夠時間讓系統 TTS 念完每個字母
      } else {
        // 所有字母念完，下一階段念整個單字
        spellingState.phase = 'word';
        spellingState.phaseTimer = 600;
      }
    } else if (spellingState.phase === 'word') {
      Audio.speak(spellingState.word.word);
      spellingState.phase = 'chinese';
      spellingState.phaseTimer = 1400; // 等英文念完
    } else if (spellingState.phase === 'chinese') {
      // 念中文（統一透過 Audio 模組，遵守靜音與 BGM 降噪）
      Audio.speakChinese(spellingState.word.translation);
      spellingState.phase = 'done';
      spellingState.phaseTimer = 1500; // 等中文念完
    } else {
      // 全部念完，進入下一個單字
      spellingState = null;
      _showNextWord();
    }
  }

  function _nextWord() { _showNextWord(); }

  // ── 控制回調 ──
  function _onDirection(dir) {
    if (state !== STATE.PLAYING) return;
    const prevDir = Snake.getDirection();
    Snake.setDirection(dir);
    // 若是有效新轉向且尚未在本週期提前移動，立即響應轉彎（不連跳）
    if (!movedByKey && dir !== prevDir) {
      const baseInterval = Config.getMoveInterval(level);
      const interval = Powerups.isSlowActive() ? Math.floor(baseInterval * 1.45) : baseInterval;
      if (moveTimer > interval * 0.25) {
        moveTimer = 0;
        movedByKey = true;
        _moveSnake();
      }
    }
  }

  function _onPause() {
    if (state === STATE.PREVIEW) {
      previewTimer = 0;
      state = STATE.PLAYING;
      return;
    }
    if (state === STATE.PLAYING) {
      state = STATE.PAUSE;
      Audio.pauseBgm();
    } else if (state === STATE.PAUSE) {
      state = STATE.PLAYING;
      Audio.resumeBgm();
    }
  }

  function _onConfirm() {
    if (state === STATE.PREVIEW) {
      previewTimer = 0;
      state = STATE.PLAYING;
    } else if (state === STATE.GAME_OVER) state = STATE.MENU;
    else if (state === STATE.PAUSE) _onPause();  // 統一用 _onPause
  }

  function _onSpeak() {
    if (state !== STATE.PLAYING && state !== STATE.PREVIEW) return;
    const word = Letters.getCurrentWord();
    if (word) Audio.speakWithChinese(word.word, word.translation);
  }

  // ── 點擊處理 ──
  function _getClickPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = (canvas.width / dpr) / rect.width;
    const scaleY = (canvas.height / dpr) / rect.height;
    let clientX, clientY;
    if (e.changedTouches) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function _hitTest(pos, btn) {
    return pos.x >= btn.x && pos.x <= btn.x + btn.w &&
           pos.y >= btn.y && pos.y <= btn.y + btn.h;
  }

  function _handleClick(e) {
    // 忽略 touchend 之後瀏覽器合成的 click（否則暫停會被立刻取消）
    if (Date.now() - _lastTouchTime < 600) return;
    _processClick(e);
  }
  function _handleTouchClick(e) {
    _lastTouchTime = Date.now();
    e.preventDefault();  // 阻止合成 click（雙保險）
    if ([STATE.MENU, STATE.SETTINGS, STATE.HELP, STATE.LEVEL_SELECT, STATE.SKIN_SELECT, STATE.PREVIEW, STATE.GAME_OVER, STATE.PAUSE].includes(state)) {
      e.stopImmediatePropagation();  // 阻止 controls.js 的 touchend handler 繼續跑（避免 _onConfirm 把 PAUSE 切回 PLAYING）
      _processClick(e);
      return;
    }
    // 暫停與重聽按鈕（遊戲中 HUD 區域）
    if (state === STATE.PLAYING) {
      const pos = _getClickPos(e);
      const pauseBtn = UI.getPauseButton();
      if (pauseBtn && _hitTest(pos, pauseBtn)) {
        e.stopImmediatePropagation();  // 阻止 controls.js 把這次點擊當成 confirm 而立刻取消暫停
        _onPause();
        return;
      }
      const speakBtn = UI.getSpeakButton();
      if (speakBtn && _hitTest(pos, speakBtn)) {
        e.stopImmediatePropagation();
        _onSpeak();
      }
    }
  }

  function _processClick(e) {
    const pos = _getClickPos(e);

    if (state === STATE.MENU) {
      (UI.getMenuButtons() || []).forEach(btn => {
        if (_hitTest(pos, btn)) {
          Audio.playClick();
          if (btn.action === 'start_solo') { gameMode = 'solo'; state = STATE.LEVEL_SELECT; }
          else if (btn.action === 'start_listening') { gameMode = 'listening'; state = STATE.LEVEL_SELECT; }
          else if (btn.action === 'start_vs_ai') { gameMode = 'vs_ai'; state = STATE.LEVEL_SELECT; }
          else if (btn.action === 'skins') state = STATE.SKIN_SELECT;
          else if (btn.action === 'settings') state = STATE.SETTINGS;
          else if (btn.action === 'help') state = STATE.HELP;
          else if (btn.action === 'home') window.location.href = 'https://nickblog.space';
          else if (btn.action === 'contact') window.location.href = 'mailto:nickpower0511@gmail.com';
        }
      });
    } else if (state === STATE.LEVEL_SELECT) {
      (UI.getLevelSelectButtons() || []).forEach(btn => {
        if (_hitTest(pos, btn)) {
          Audio.playClick();
          if (btn.action === 'back') {
            state = STATE.MENU;
          } else {
            selectedWordLevel = btn.value;
            _startGame();
          }
        }
      });
    } else if (state === STATE.SKIN_SELECT) {
      (UI.getSkinSelectButtons() || []).forEach(btn => {
        if (_hitTest(pos, btn)) {
          Audio.playClick();
          if (btn.action === 'back') {
            state = STATE.MENU;
          } else if (btn.action === 'select' && btn.unlocked) {
            selectedSkin = btn.value;
            Scene3D.setSkin(selectedSkin);
            _saveSettings();
          }
        }
      });
    } else if (state === STATE.SETTINGS) {
      (UI.getSettingsButtons() || []).forEach(btn => {
        if (_hitTest(pos, btn)) {
          Audio.playClick();
          if (btn.action === 'difficulty') settings.difficulty = btn.value;
          else if (btn.action === 'control') {
            settings.control = btn.value;
            Controls.setMode(btn.value);
          } else if (btn.action === 'mute') {
            settings.muted = btn.value;
            Audio.setMuted(settings.muted);
          } else if (btn.action === 'back') {
            _saveSettings();
            state = STATE.MENU;
          }
        }
      });
    } else if (state === STATE.HELP) {
      const helpBack = UI.getHelpBackButton();
      if (helpBack && _hitTest(pos, helpBack)) {
        Audio.playClick();
        state = STATE.MENU;
      }
    } else if (state === STATE.PREVIEW) {
      previewTimer = 0;
      state = STATE.PLAYING;
    } else if (state === STATE.GAME_OVER) {
      Audio.playClick();
      const hitBtn = (UI.getGameOverButtons() || []).find(btn => _hitTest(pos, btn));
      if (hitBtn && hitBtn.action === 'replay') {
        _startGame();
      } else {
        state = STATE.MENU;
      }
    } else if (state === STATE.PAUSE) {
      Audio.playClick();
      const hitBtn = (UI.getPauseButtons() || []).find(btn => _hitTest(pos, btn));
      if (hitBtn && hitBtn.action === 'menu') {
        Audio.stopBgm();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        Powerups.reset();
        state = STATE.MENU;
      } else {
        _onPause();  // 點擊「繼續遊戲」或空白處皆繼續
      }
    } else if (state === STATE.PLAYING) {
      // 檢查暫停與重聽按鈕
      const pauseBtn = UI.getPauseButton();
      if (pauseBtn && _hitTest(pos, pauseBtn)) {
        _onPause();
        return;
      }
      const speakBtn = UI.getSpeakButton();
      if (speakBtn && _hitTest(pos, speakBtn)) {
        _onSpeak();
      }
    }
  }

  // ── 渲染 ──
  function _render(dt = 16) {
    const lw = _logicalW();
    const lh = _logicalH();
    ctx.clearRect(0, 0, lw, lh);

    if ([STATE.MENU, STATE.SETTINGS, STATE.HELP, STATE.LEVEL_SELECT, STATE.SKIN_SELECT].includes(state)) {
      if (Scene3D.isAvailable()) {
        Scene3D.setVisible(true);
        const showPreview = state === STATE.SKIN_SELECT;
        Scene3D.setMenuMode(true, showPreview);
        if (showPreview) {
          Scene3D.updateSnake([{ x: 6, y: 9 }, { x: 6, y: 8 }, { x: 6, y: 7 }], null, 1, 'down', false);
        }
        Scene3D.render(dt, { x: 0, y: 0 });
      }
      if (state === STATE.MENU) {
        const bestScore = Math.max(0, ...Object.values(highScores));
        const skinObj = (Config.SKINS || []).find(s => s.id === selectedSkin) || Config.SKINS[0];
        UI.drawMenu(settings, {
          totalWords: totalWordsLearned,
          bestScore,
          skinName: skinObj ? skinObj.name : '冒險藍蛇',
        });
      }
      else if (state === STATE.SETTINGS) UI.drawSettings(settings);
      else if (state === STATE.HELP) UI.drawHelp();
      else if (state === STATE.LEVEL_SELECT) UI.drawLevelSelect(wrongHistory.length);
      else if (state === STATE.SKIN_SELECT) UI.drawSkinSelect(selectedSkin, totalWordsLearned);
      return;
    }

    // 遊戲畫面
    const shake = UI.getShakeOffset();
    const baseInterval = Config.getMoveInterval(level);
    const interval = Powerups.isSlowActive() ? Math.floor(baseInterval * 1.45) : baseInterval;
    const interp = (state === STATE.PLAYING)
      ? Math.min(1, moveTimer / interval)
      : 1;
    const vsInfo = gameMode === 'vs_ai' ? { active: true, aiScore: Rival.getScore() } : null;
    const isListening = gameMode === 'listening';

    if (Scene3D.isAvailable()) {
      Scene3D.setVisible(true);
      Scene3D.setMenuMode(false);
      Scene3D.updateLetters(Letters.getTiles(), Letters.getTargetChar(), settings.difficulty);
      Scene3D.updatePowerup(Powerups.getItem());
      Scene3D.updateSnake(
        Snake.getBody(), Snake.getPrevBody(), interp, Snake.getDirection(), invincibleTimer > 0,
        { double: Powerups.isDoubleActive(), slow: Powerups.isSlowActive() }
      );
      const rivalInterp = (state === STATE.PLAYING && gameMode === 'vs_ai' && !Powerups.isFreezeActive())
        ? Math.min(1, rivalMoveTimer / _getRivalInterval(level, baseInterval))
        : 1;
      Scene3D.updateRival(
        Rival.getBody(), Rival.getPrevBody(), rivalInterp, Rival.getDirection(),
        gameMode === 'vs_ai', Powerups.isFreezeActive()
      );
      Scene3D.render(dt, shake);

      ctx.save();
      ctx.translate(shake.x, shake.y);
      UI.drawHUD(level, lives, Letters.getCurrentWord(), Letters.getLetterIndex(), Letters.getTargetChar(), vsInfo, isListening);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(shake.x, shake.y);

      UI.drawHUD(level, lives, Letters.getCurrentWord(), Letters.getLetterIndex(), Letters.getTargetChar(), vsInfo, isListening);
      UI.drawBoard();
      UI.drawLetters(Letters.getTiles(), Letters.getTargetChar(), settings.difficulty);
      UI.drawSnake(Snake.getBody(), Snake.getDirection(), invincibleTimer > 0, Snake.getPrevBody(), interp);

      ctx.restore();
    }

    // 覆蓋畫面
    if (state === STATE.PREVIEW) UI.drawPreview(Letters.getCurrentWord(), previewTimer, isListening);
    else if (state === STATE.PAUSE) UI.drawPause();
    else if (state === STATE.WORD_COMPLETE) UI.drawWordCompleteOverlay(Letters.getCurrentWord());
    else if (state === STATE.WRONG_COUNTDOWN) UI.drawWrongCountdown(wrongCountdownTimer);
    else if (state === STATE.SPELLING) UI.drawSpelling(spellingState);
    else if (state === STATE.LEVEL_CLEAR) UI.drawLevelClear(level);
    else if (state === STATE.GAME_OVER) UI.drawGameOver(highScores[selectedWordLevel] || 0, isNewRecord, missedWords, vsInfo);
  }

  // ── 錯題紀錄與最高分 ──
  function _recordMissedWord(wordObj) {
    if (!wordObj) return;
    if (!missedWords.some(w => w.word === wordObj.word)) {
      missedWords.push({ word: wordObj.word, translation: wordObj.translation });
    }
    if (!wrongHistory.some(w => w.word === wordObj.word)) {
      wrongHistory.unshift({ word: wordObj.word, translation: wordObj.translation });
      if (wrongHistory.length > 60) wrongHistory.pop();
      _saveSettings();
    }
  }

  function _updateHighScore() {
    const cur = Scoring.getScore();
    const prev = highScores[selectedWordLevel] || 0;
    if (cur > prev) {
      highScores[selectedWordLevel] = cur;
      isNewRecord = true;
      _saveSettings();
    }
  }

  // ── 設定存取 ──
  function _loadSettings() {
    try {
      const saved = localStorage.getItem(Config.STORAGE_KEY);
      if (saved) {
        const s = JSON.parse(saved);
        if (s.difficulty) settings.difficulty = s.difficulty;
        if (s.control) settings.control = s.control;
        if (typeof s.muted === 'boolean') {
          settings.muted = s.muted;
          Audio.setMuted(settings.muted);
        }
        if (s.highScores && typeof s.highScores === 'object') highScores = s.highScores;
        if (s.selectedSkin) selectedSkin = s.selectedSkin;
        if (typeof s.totalWordsLearned === 'number') totalWordsLearned = s.totalWordsLearned;
        if (Array.isArray(s.wrongHistory)) wrongHistory = s.wrongHistory;
      }
    } catch (e) {}
  }

  function _saveSettings() {
    try {
      localStorage.setItem(Config.STORAGE_KEY, JSON.stringify({
        ...settings,
        highScores,
        selectedSkin,
        totalWordsLearned,
        wrongHistory,
      }));
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init };
})();
