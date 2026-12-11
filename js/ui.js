/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   ui.js — HUD、選單、暫停、結束畫面
   ════════════════════════════════════════════ */

const UI = (() => {
  let canvas, ctx;

  // 按鈕區域
  let _menuButtons = [];
  let _settingsButtons = [];
  let _helpBackButton = null;
  let _levelSelectButtons = [];
  let _skinSelectButtons = [];
  let _pauseButton = null;
  let _speakButton = null;
  let _pauseButtons = [];

  function init(c, context) {
    canvas = c;
    ctx = context;
  }

  // 邏輯尺寸（已被 dpr scale 過，直接用 canvas 邏輯尺寸）
  function _w() { return canvas.width / (window.devicePixelRatio || 1); }
  function _h() { return canvas.height / (window.devicePixelRatio || 1); }

  // 背景 offscreen canvas（只畫一次）
  let _bgCanvas = null;

  // 圓角矩形相容
  function _roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  function _drawOverlay(alpha = 0.7) {
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    ctx.fillRect(0, 0, _w(), _h());
  }

  // ══════════════════════════════════════
  // HUD 上方狀態列
  // ══════════════════════════════════════
  function drawHUD(level, lives, word, letterIndex, targetChar, vsInfo = null, listeningMode = false) {
    const w = _w();
    const h = Config.HUD_HEIGHT;
    const scale = w / 400;

    // 背景（3D 模式下使用浮動圓角毛玻璃膠囊，2D 模式維持滿版）
    if (typeof Scene3D !== 'undefined' && Scene3D.isAvailable()) {
      const m = 6 * scale;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
      _roundRect(m, m, w - m * 2, h - m * 2, 14 * scale);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = Config.COLORS.hudBg;
      ctx.fillRect(0, 0, w, h);
    }

    const pad = 10 * scale;
    ctx.textBaseline = 'middle';
    const row1Y = h * 0.28;

    // 生命愛心
    const heartSize = 16 * scale;
    for (let i = 0; i < Config.LIVES.max; i++) {
      ctx.fillStyle = i < lives ? Config.COLORS.heartFull : Config.COLORS.heartEmpty;
      ctx.font = `${heartSize}px sans-serif`;
      ctx.textAlign = 'start';
      ctx.fillText('♥', pad + i * (heartSize + 3 * scale), row1Y);
    }

    // Level
    ctx.fillStyle = Config.COLORS.hudText;
    ctx.font = `bold ${14 * scale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`LV.${level}`, w * 0.34, row1Y);

    // Score（對戰模式顯示雙方比數）
    if (vsInfo && vsInfo.active) {
      ctx.font = `bold ${13 * scale}px sans-serif`;
      ctx.fillStyle = '#5dade2';
      ctx.fillText(`你 ${Scoring.getScore()}`, w * 0.52, row1Y);
      ctx.fillStyle = '#aaa';
      ctx.fillText(':', w * 0.61, row1Y);
      ctx.fillStyle = '#ff7f50';
      ctx.fillText(`${vsInfo.aiScore} AI`, w * 0.71, row1Y);
    } else {
      ctx.fillText(`${Scoring.getScore()}`, w * 0.56, row1Y);
    }

    // Combo
    const mult = Scoring.getMultiplier();
    if (mult > 1 && !(vsInfo && vsInfo.active)) {
      ctx.fillStyle = Config.COLORS.comboText;
      ctx.font = `bold ${15 * scale}px sans-serif`;
      ctx.fillText(`×${mult}`, w * 0.75, row1Y);
    }

    // 暫停按鈕（右上角）與重聽發音按鈕（其左側）
    const btnSize = 28 * scale;
    const btnX = w - btnSize - pad;
    const btnY = row1Y - btnSize / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    _roundRect(btnX, btnY, btnSize, btnSize, 5 * scale);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `${14 * scale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('⏸', btnX + btnSize / 2, row1Y);
    _pauseButton = { x: btnX, y: btnY, w: btnSize, h: btnSize };

    const speakX = btnX - btnSize - 6 * scale;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    _roundRect(speakX, btnY, btnSize, btnSize, 5 * scale);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `${13 * scale}px sans-serif`;
    ctx.fillText('🔊', speakX + btnSize / 2, row1Y);
    _speakButton = { x: speakX, y: btnY, w: btnSize, h: btnSize };

    // 第二行：單字進度
    if (word) {
      const row2Y = h * 0.68;
      const wordUpper = word.word.toUpperCase();
      ctx.textAlign = 'center';

      // 中文提示
      ctx.fillStyle = '#aaa';
      ctx.font = `${12 * scale}px sans-serif`;
      ctx.fillText(word.translation, w * 0.13, row2Y);

      // 字母進度
      const charW = Math.min(20 * scale, (w * 0.6) / wordUpper.length);
      const totalW = charW * wordUpper.length;
      const startX = (w - totalW) / 2 + charW / 2 + w * 0.05;
      for (let i = 0; i < wordUpper.length; i++) {
        const x = startX + i * charW;
        const displayChar = (listeningMode && i >= letterIndex) ? '_' : wordUpper[i];
        if (i < letterIndex) {
          ctx.fillStyle = '#2ecc71';
          ctx.font = `bold ${16 * scale}px sans-serif`;
        } else if (i === letterIndex) {
          ctx.fillStyle = '#f1c40f';
          ctx.font = `bold ${18 * scale}px sans-serif`;
        } else {
          ctx.fillStyle = '#555';
          ctx.font = `${16 * scale}px sans-serif`;
        }
        ctx.fillText(displayChar, x, row2Y);
      }

      // 道具 Buff 標籤（右側）
      if (typeof Powerups !== 'undefined') {
        const badges = Powerups.getActiveBadges();
        if (badges.length > 0) {
          ctx.fillStyle = '#f1c40f';
          ctx.font = `bold ${11 * scale}px sans-serif`;
          ctx.textAlign = 'right';
          ctx.fillText(badges[0], w - pad, row2Y);
        }
      }
    }

    ctx.textAlign = 'start';
  }

  // ══════════════════════════════════════
  // 棋盤格背景
  // ══════════════════════════════════════
  function _buildBgCanvas() {
    const cell = Config.GRID.cellSize;
    const cols = Config.GRID.cols;
    const rows = Config.GRID.rows;
    const w = cols * cell;
    const h = rows * cell;

    _bgCanvas = document.createElement('canvas');
    _bgCanvas.width = w;
    _bgCanvas.height = h;
    const bgCtx = _bgCanvas.getContext('2d');

    // 漸層底色：從淺天藍到柔綠
    const grad = bgCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#b8e6c8');
    grad.addColorStop(0.4, '#a3d9a5');
    grad.addColorStop(1, '#7bc67e');
    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, w, h);

    // 棋盤格（微妙深淺交替）
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        if ((x + y) % 2 === 1) {
          bgCtx.fillStyle = 'rgba(0,0,0,0.06)';
          bgCtx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
    }

    // 隨機點綴淡色圓點（像草地上的小花/光斑）
    bgCtx.globalAlpha = 0.08;
    const dotColors = ['#fff', '#fffde7', '#e8f5e9'];
    for (let i = 0; i < 40; i++) {
      const dx = Math.random() * w;
      const dy = Math.random() * h;
      const dr = 3 + Math.random() * 8;
      bgCtx.fillStyle = dotColors[Math.floor(Math.random() * dotColors.length)];
      bgCtx.beginPath();
      bgCtx.arc(dx, dy, dr, 0, Math.PI * 2);
      bgCtx.fill();
    }
    bgCtx.globalAlpha = 1;
  }

  function drawBoard() {
    const cell = Config.GRID.cellSize;
    const offY = Config.HUD_HEIGHT;
    const boardW = Config.GRID.cols * cell;
    const boardH = Config.GRID.rows * cell;

    if (!_bgCanvas || _bgCanvas.width !== boardW || _bgCanvas.height !== boardH) {
      _buildBgCanvas();
    }
    ctx.drawImage(_bgCanvas, 0, offY);
  }

  // ══════════════════════════════════════
  // 蛇
  // ══════════════════════════════════════
  function drawSnake(body, direction, invincible, prevBody, interp = 1) {
    const cell = Config.GRID.cellSize;
    const offY = Config.HUD_HEIGHT;

    body.forEach((seg, i) => {
      let drawX = seg.x;
      let drawY = seg.y;
      if (prevBody && prevBody[i] && interp < 1) {
        const dx = seg.x - prevBody[i].x;
        const dy = seg.y - prevBody[i].y;
        // 穿越邊界時不做插值，避免橫跨整個畫面
        if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
          drawX = prevBody[i].x + dx * interp;
          drawY = prevBody[i].y + dy * interp;
        }
      }
      const px = drawX * cell;
      const py = offY + drawY * cell;
      const r = cell * 0.45;

      if (invincible && Math.floor(Date.now() / 100) % 2 === 0) {
        ctx.globalAlpha = 0.4;
      }

      if (i === 0) {
        ctx.fillStyle = Config.COLORS.snakeHead;
        ctx.beginPath();
        ctx.arc(px + cell / 2, py + cell / 2, r, 0, Math.PI * 2);
        ctx.fill();

        const eyeR = r * 0.25;
        const eyeOff = r * 0.35;
        let ex1, ey1, ex2, ey2;
        const cx = px + cell / 2, cy = py + cell / 2;
        switch (direction) {
          case 'up':    ex1 = cx - eyeOff; ey1 = cy - eyeOff; ex2 = cx + eyeOff; ey2 = cy - eyeOff; break;
          case 'down':  ex1 = cx - eyeOff; ey1 = cy + eyeOff; ex2 = cx + eyeOff; ey2 = cy + eyeOff; break;
          case 'left':  ex1 = cx - eyeOff; ey1 = cy - eyeOff; ex2 = cx - eyeOff; ey2 = cy + eyeOff; break;
          case 'right': ex1 = cx + eyeOff; ey1 = cy - eyeOff; ex2 = cx + eyeOff; ey2 = cy + eyeOff; break;
        }
        ctx.fillStyle = Config.COLORS.snakeEye;
        ctx.beginPath(); ctx.arc(ex1, ey1, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex2, ey2, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = Config.COLORS.snakePupil;
        ctx.beginPath(); ctx.arc(ex1, ey1, eyeR * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex2, ey2, eyeR * 0.5, 0, Math.PI * 2); ctx.fill();
      } else {
        const ratio = i / body.length;
        const blue = Math.floor(175 - ratio * 40);
        ctx.fillStyle = `rgb(74, ${Math.floor(88 - ratio * 20)}, ${blue})`;
        ctx.beginPath();
        ctx.arc(px + cell / 2, py + cell / 2, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  // ══════════════════════════════════════
  // 字母方塊
  // ══════════════════════════════════════
  function drawLetters(tiles, targetChar, difficulty) {
    const cell = Config.GRID.cellSize;
    const offY = Config.HUD_HEIGHT;
    const time = Date.now();

    tiles.forEach(tile => {
      const px = tile.x * cell;
      const py = offY + tile.y * cell;
      const pad = cell * 0.08;
      const r = cell * 0.15;

      const isTarget = difficulty === Config.DIFFICULTY.EASY &&
                       tile.isCorrect && tile.char === Letters.getTargetChar();
      let glowOffset = 0;

      if (isTarget) {
        glowOffset = Math.sin(time / 200) * 2;
        ctx.shadowColor = Config.COLORS.glowColor;
        ctx.shadowBlur = 12;
      }

      ctx.fillStyle = Config.COLORS.letterBg;
      _roundRect(px + pad, py + pad + glowOffset, cell - pad * 2, cell - pad * 2, r);
      ctx.fill();

      ctx.strokeStyle = isTarget ? '#2ecc71' : Config.COLORS.letterBorder;
      ctx.lineWidth = isTarget ? 3 : 1.5;
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      ctx.fillStyle = Config.COLORS.letterText;
      ctx.font = `bold ${cell * 0.55}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.char, px + cell / 2, py + cell / 2 + glowOffset);
    });

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 覆蓋畫面
  // ══════════════════════════════════════

  // 單字預覽
  function drawPreview(word, countdown, listeningMode = false) {
    _drawOverlay(0.8);
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = listeningMode ? '#3498db' : '#fff';
    ctx.font = `bold ${(listeningMode ? 28 : 36) * scale}px sans-serif`;
    ctx.fillText(listeningMode ? '🎧 聽音拼字' : word.word.toUpperCase(), cx, cy - 40 * scale);

    ctx.fillStyle = '#f1c40f';
    ctx.font = `${22 * scale}px sans-serif`;
    ctx.fillText(word.translation, cx, cy + 10 * scale);

    ctx.fillStyle = '#aaa';
    ctx.font = `${16 * scale}px sans-serif`;
    const hintStr = listeningMode
      ? word.word.split('').map(() => '_').join(' ')
      : word.word.toUpperCase().split('').join(' - ');
    ctx.fillText(hintStr, cx, cy + 45 * scale);

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${28 * scale}px sans-serif`;
    ctx.fillText(Math.ceil(countdown / 1000), cx, cy + 85 * scale);

    ctx.fillStyle = '#888';
    ctx.font = `${12 * scale}px sans-serif`;
    ctx.fillText('點擊或按空白鍵跳過', cx, cy + 120 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // 暫停
  function drawPause() {
    _drawOverlay(0.75);
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${28 * scale}px sans-serif`;
    ctx.fillText('⏸ 遊戲已暫停', cx, cy - 65 * scale);

    const btnW = 200 * scale, btnH = 44 * scale;
    const btns = [
      { text: '▶ 繼續遊戲', y: cy - 5 * scale, action: 'resume', color: '#2ecc71' },
      { text: '🏠 回到主畫面', y: cy + 55 * scale, action: 'menu', color: '#e74c3c' },
    ];

    _pauseButtons = [];
    btns.forEach(btn => {
      ctx.fillStyle = btn.color === '#e74c3c' ? 'rgba(231,76,60,0.16)' : 'rgba(46,204,113,0.16)';
      _roundRect(cx - btnW / 2, btn.y - btnH / 2, btnW, btnH, 10 * scale);
      ctx.fill();
      ctx.strokeStyle = btn.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${16 * scale}px sans-serif`;
      ctx.fillText(btn.text, cx, btn.y);
      _pauseButtons.push({
        action: btn.action,
        x: cx - btnW / 2, y: btn.y - btnH / 2, w: btnW, h: btnH,
      });
    });

    ctx.fillStyle = '#aaa';
    ctx.font = `${13 * scale}px sans-serif`;
    ctx.fillText('按空白鍵或 Enter 繼續', cx, cy + 105 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // 完成單字
  function drawWordCompleteOverlay(word) {
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    _drawOverlay(0.4);

    ctx.fillStyle = '#2ecc71';
    ctx.font = `bold ${30 * scale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`✓ ${word.word.toUpperCase()} = ${word.translation}`, cx, cy);

    const mult = Scoring.getMultiplier();
    if (mult > 1) {
      ctx.fillStyle = Config.COLORS.comboText;
      ctx.font = `bold ${20 * scale}px sans-serif`;
      ctx.fillText(`COMBO ×${mult}`, cx, cy + 35 * scale);
    }

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // 吃錯倒數
  function drawWrongCountdown(timer) {
    _drawOverlay(0.6);
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#e74c3c';
    ctx.font = `bold ${22 * scale}px sans-serif`;
    ctx.fillText('✗ 吃錯了！保留進度繼續', cx, cy - 35 * scale);

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${50 * scale}px sans-serif`;
    ctx.fillText(Math.ceil(timer / 1000), cx, cy + 25 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // 拼讀畫面
  function drawSpelling(ss) {
    if (!ss) return;
    _drawOverlay(0.5);
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 顯示單字（已念的字母高亮）
    const charW = Math.min(30 * scale, (w * 0.7) / ss.chars.length);
    const totalW = charW * ss.chars.length;
    const startX = cx - totalW / 2 + charW / 2;

    for (let i = 0; i < ss.chars.length; i++) {
      const x = startX + i * charW;
      if (ss.phase === 'letters' && i < ss.charIndex) {
        ctx.fillStyle = '#2ecc71';
        ctx.font = `bold ${32 * scale}px sans-serif`;
      } else if (ss.phase === 'letters' && i === ss.charIndex) {
        ctx.fillStyle = '#f1c40f';
        ctx.font = `bold ${36 * scale}px sans-serif`;
      } else if (ss.phase !== 'letters') {
        ctx.fillStyle = '#2ecc71';
        ctx.font = `bold ${32 * scale}px sans-serif`;
      } else {
        ctx.fillStyle = '#777';
        ctx.font = `${28 * scale}px sans-serif`;
      }
      ctx.fillText(ss.chars[i], x, cy - 30 * scale);
    }

    // 階段提示
    if (ss.phase === 'word' || ss.phase === 'chinese' || ss.phase === 'done') {
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${24 * scale}px sans-serif`;
      ctx.fillText(ss.word.word, cx, cy + 20 * scale);

      ctx.fillStyle = '#f1c40f';
      ctx.font = `${20 * scale}px sans-serif`;
      ctx.fillText(ss.word.translation, cx, cy + 55 * scale);
    }

    // ✓ 標記
    ctx.fillStyle = '#2ecc71';
    ctx.font = `bold ${18 * scale}px sans-serif`;
    ctx.fillText('✓', cx, cy - 70 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // 過關
  function drawLevelClear(level) {
    _drawOverlay(0.7);
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#f1c40f';
    ctx.font = `bold ${32 * scale}px sans-serif`;
    ctx.fillText(`🎉 LEVEL ${level} 過關！`, cx, cy - 15 * scale);

    ctx.fillStyle = '#fff';
    ctx.font = `${18 * scale}px sans-serif`;
    ctx.fillText(`+200 過關獎勵`, cx, cy + 25 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // 遊戲結束
  function drawGameOver(highScore = 0, isNewRecord = false, missedWords = [], vsInfo = null) {
    _drawOverlay(0.85);
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const hasMissed = missedWords.length > 0;
    const topY = hasMissed ? cy - 135 * scale : cy - 95 * scale;

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${26 * scale}px sans-serif`;
    ctx.fillText('🐍 蛇蛇單字冒險 🐍', cx, topY);

    if (vsInfo && vsInfo.active) {
      const pScore = Scoring.getScore();
      const aScore = vsInfo.aiScore;
      const winText = pScore > aScore ? '🏆 你贏過 AI 了！' : (pScore === aScore ? '🤝 平手！勢均力敵' : '🤖 AI 略勝一籌！');
      ctx.fillStyle = pScore >= aScore ? '#2ecc71' : '#ff7f50';
      ctx.font = `bold ${20 * scale}px sans-serif`;
      ctx.fillText(winText, cx, topY + 40 * scale);
    } else {
      ctx.fillStyle = '#f1c40f';
      ctx.font = `${19 * scale}px sans-serif`;
      ctx.fillText(`恭喜你學了 ${Scoring.getWordsCompleted()} 個單字！`, cx, topY + 40 * scale);
    }

    ctx.fillStyle = '#fff';
    ctx.font = `${17 * scale}px sans-serif`;
    if (vsInfo && vsInfo.active) {
      ctx.fillText(`你：${Scoring.getScore()} 分   AI：${vsInfo.aiScore} 分`, cx, topY + 75 * scale);
    } else {
      ctx.fillText(`分數：${Scoring.getScore()}   最高分：${highScore}`, cx, topY + 75 * scale);
    }

    if (isNewRecord) {
      ctx.fillStyle = '#2ecc71';
      ctx.font = `bold ${15 * scale}px sans-serif`;
      ctx.fillText('🏆 新紀錄！', cx, topY + 100 * scale);
    }

    ctx.fillStyle = '#ddd';
    ctx.font = `${16 * scale}px sans-serif`;
    ctx.fillText(`最高 combo：×${Scoring.getMaxCombo() >= 2 ? Scoring.getMaxCombo() : '-'}`, cx, topY + (isNewRecord ? 125 : 105) * scale);

    let nextY = topY + (isNewRecord ? 155 : 135) * scale;
    if (hasMissed) {
      ctx.fillStyle = '#e74c3c';
      ctx.font = `bold ${14 * scale}px sans-serif`;
      ctx.fillText('📖 本局錯題回顧', cx, nextY);
      nextY += 22 * scale;
      const previewList = missedWords.slice(0, 4);
      ctx.fillStyle = '#ecf0f1';
      ctx.font = `${13 * scale}px sans-serif`;
      previewList.forEach(item => {
        ctx.fillText(`${item.word} — ${item.translation}`, cx, nextY);
        nextY += 20 * scale;
      });
      if (missedWords.length > 4) {
        ctx.fillStyle = '#aaa';
        ctx.fillText(`...還有 ${missedWords.length - 4} 個單字`, cx, nextY);
        nextY += 20 * scale;
      }
      nextY += 10 * scale;
    } else {
      ctx.fillStyle = '#aaa';
      ctx.font = `${14 * scale}px sans-serif`;
      ctx.fillText('下次再來挑戰！', cx, nextY);
      nextY += 32 * scale;
    }

    ctx.fillStyle = '#2ecc71';
    ctx.font = `bold ${16 * scale}px sans-serif`;
    ctx.fillText('點擊回到主選單', cx, nextY + 8 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 主選單
  // ══════════════════════════════════════
  function _drawMenuBackdrop(w, h) {
    ctx.fillStyle = (typeof Scene3D !== 'undefined' && Scene3D.isAvailable())
      ? 'rgba(15, 23, 42, 0.76)'
      : '#1a1a2e';
    ctx.fillRect(0, 0, w, h);
  }

  function drawMenu() {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    let y = h * 0.12;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 標題
    ctx.fillStyle = '#2ecc71';
    ctx.font = `bold ${34 * scale}px sans-serif`;
    ctx.fillText('🐍 蛇蛇單字冒險 🐍', cx, y);
    y += 35 * scale;

    // 副標
    ctx.fillStyle = '#888';
    ctx.font = `${13 * scale}px sans-serif`;
    ctx.fillText('Snake Word Adventure', cx, y);
    y += 55 * scale;

    // 主按鈕（單人/聽力並排 + AI 對戰 + 造型/設定並排 + 說明）
    const btnW = 220 * scale, btnH = 46 * scale, btnGap = 56 * scale;
    const btns = [
      { text: '▶ 單人冒險', y: y, x: cx - 58 * scale, w: 108 * scale, action: 'start_solo', color: '#2ecc71' },
      { text: '🎧 聽力盲拼', y: y, x: cx + 58 * scale, w: 108 * scale, action: 'start_listening', color: '#3498db' },
      { text: '⚔️ AI 對戰模式', y: y + btnGap, x: cx, w: btnW, action: 'start_vs_ai', color: '#ff6b35' },
      { text: '🎨 造型', y: y + btnGap * 2, x: cx - 58 * scale, w: 108 * scale, action: 'skins', color: '#f1c40f' },
      { text: '⚙ 設定', y: y + btnGap * 2, x: cx + 58 * scale, w: 108 * scale, action: 'settings', color: '#2ecc71' },
      { text: '❓ 遊戲說明', y: y + btnGap * 3, x: cx, w: btnW, action: 'help', color: '#2ecc71' },
    ];

    btns.forEach(btn => {
      const fillMap = {
        '#ff6b35': 'rgba(255,107,53,0.16)',
        '#f1c40f': 'rgba(241,196,15,0.14)',
        '#3498db': 'rgba(52,152,219,0.16)',
        '#2ecc71': 'rgba(46,204,113,0.12)',
      };
      ctx.fillStyle = fillMap[btn.color] || 'rgba(46,204,113,0.12)';
      _roundRect(btn.x - btn.w / 2, btn.y - btnH / 2, btn.w, btnH, 12 * scale);
      ctx.fill();
      ctx.strokeStyle = btn.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${(btn.w < 150 * scale ? 14 : 16) * scale}px sans-serif`;
      ctx.fillText(btn.text, btn.x, btn.y);
    });

    // 底部功能列：回首頁
    const footY = y + btnGap * 3 + 52 * scale;
    const smallBtnW = 100 * scale, smallBtnH = 34 * scale, smallGap = 12 * scale;
    const footBtns = [
      { text: '🏠 回首頁', action: 'home' },
      { text: '📧 聯絡作者', action: 'contact' },
    ];
    const footTotalW = footBtns.length * smallBtnW + (footBtns.length - 1) * smallGap;
    const footStartX = cx - footTotalW / 2 + smallBtnW / 2;

    footBtns.forEach((btn, i) => {
      const bx = footStartX + i * (smallBtnW + smallGap);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      _roundRect(bx - smallBtnW / 2, footY - smallBtnH / 2, smallBtnW, smallBtnH, 8 * scale);
      ctx.fill();
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#aaa';
      ctx.font = `${12 * scale}px sans-serif`;
      ctx.fillText(btn.text, bx, footY);
    });

    // 版本 / 版權 / 作者
    const infoY = footY + 40 * scale;
    ctx.fillStyle = '#555';
    ctx.font = `${10 * scale}px sans-serif`;
    ctx.fillText('🐍 作者：小魚爹  ·  v1.0', cx, infoY);
    ctx.fillText('© 2026 小魚爹學習樂園  nickblog.space', cx, infoY + 16 * scale);

    // 記錄所有按鈕位置
    _menuButtons = btns.map(b => ({
      action: b.action,
      x: b.x - b.w / 2, y: b.y - btnH / 2, w: b.w, h: btnH,
    }));
    footBtns.forEach((btn, i) => {
      const bx = footStartX + i * (smallBtnW + smallGap);
      _menuButtons.push({
        action: btn.action,
        x: bx - smallBtnW / 2, y: footY - smallBtnH / 2, w: smallBtnW, h: smallBtnH,
      });
    });

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 單字難度選擇
  // ══════════════════════════════════════
  function drawLevelSelect(wrongHistoryCount = 0) {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    let y = 45 * scale;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#2ecc71';
    ctx.font = `bold ${22 * scale}px sans-serif`;
    ctx.fillText('📚 選擇單字難度', cx, y);
    y += 42 * scale;

    const btnW = 260 * scale, btnH = 44 * scale, gap = 9 * scale;
    const levels = [
      { text: '🚀 漸進挑戰', sub: '隨關卡從國小升至多益', value: 'progressive', color: '#1abc9c', enabled: true },
      { text: '🌱 國小單字', sub: '基礎日常・323 題', value: 'elementary', color: '#2ecc71', enabled: true },
      { text: '📖 國中單字', sub: '進階生活・326 題', value: 'middle', color: '#3498db', enabled: true },
      { text: '🎓 高中單字', sub: '核心字彙・360 題', value: 'high', color: '#e67e22', enabled: true },
      { text: '💼 多益 600', sub: '商務職場・360 題', value: 'toeic600', color: '#9b59b6', enabled: true },
      { text: '🏆 多益 999', sub: '高階商管・309 題', value: 'toeic999', color: '#e74c3c', enabled: true },
      {
        text: '📝 錯題特訓',
        sub: wrongHistoryCount > 0 ? `複習錯題・目前 ${wrongHistoryCount} 題` : '目前尚無錯題紀錄',
        value: 'wrong_review',
        color: wrongHistoryCount > 0 ? '#f1c40f' : '#555',
        enabled: wrongHistoryCount > 0,
      },
    ];

    _levelSelectButtons = [];
    levels.forEach(lv => {
      ctx.fillStyle = lv.enabled ? `${lv.color}15` : 'rgba(0,0,0,0.2)';
      _roundRect(cx - btnW / 2, y - btnH / 2, btnW, btnH, 10 * scale);
      ctx.fill();
      ctx.strokeStyle = lv.color;
      ctx.lineWidth = lv.enabled ? 2 : 1;
      ctx.stroke();

      ctx.fillStyle = lv.enabled ? '#fff' : '#777';
      ctx.font = `bold ${15 * scale}px sans-serif`;
      ctx.fillText(lv.text, cx, y - 8 * scale);

      ctx.fillStyle = lv.enabled ? '#aaa' : '#666';
      ctx.font = `${11 * scale}px sans-serif`;
      ctx.fillText(lv.sub, cx, y + 11 * scale);

      if (lv.enabled) {
        _levelSelectButtons.push({
          action: 'select', value: lv.value,
          x: cx - btnW / 2, y: y - btnH / 2, w: btnW, h: btnH,
        });
      }
      y += btnH + gap;
    });

    // 返回按鈕
    y += 5 * scale;
    const backW = 140 * scale, backH = 38 * scale;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    _roundRect(cx - backW / 2, y - backH / 2, backW, backH, 8 * scale);
    ctx.fill();
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#aaa';
    ctx.font = `bold ${14 * scale}px sans-serif`;
    ctx.fillText('← 返回', cx, y);
    _levelSelectButtons.push({ action: 'back', x: cx - backW / 2, y: y - backH / 2, w: backW, h: backH });

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 造型選擇畫面
  // ══════════════════════════════════════
  function drawSkinSelect(selectedSkin, totalWordsLearned) {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    let y = 55 * scale;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#f1c40f';
    ctx.font = `bold ${24 * scale}px sans-serif`;
    ctx.fillText('🎨 蛇蛇造型圖鑑', cx, y);
    y += 28 * scale;

    ctx.fillStyle = '#bdc3c7';
    ctx.font = `${13 * scale}px sans-serif`;
    ctx.fillText(`累計學會單字：${totalWordsLearned} 個`, cx, y);
    y += 42 * scale;

    const btnW = 265 * scale, btnH = 56 * scale, gap = 14 * scale;
    _skinSelectButtons = [];

    (Config.SKINS || []).forEach(skin => {
      const unlocked = totalWordsLearned >= skin.unlockWords;
      const isSelected = selectedSkin === skin.id;

      ctx.fillStyle = isSelected
        ? 'rgba(46, 204, 113, 0.22)'
        : (unlocked ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.25)');
      _roundRect(cx - btnW / 2, y - btnH / 2, btnW, btnH, 12 * scale);
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#2ecc71' : (unlocked ? skin.head : '#555');
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.stroke();

      // 色球預覽
      ctx.fillStyle = unlocked ? skin.head : '#555';
      ctx.beginPath();
      ctx.arc(cx - btnW / 2 + 28 * scale, y, 13 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = unlocked ? '#fff' : '#888';
      ctx.font = `bold ${16 * scale}px sans-serif`;
      ctx.fillText(skin.name, cx + 10 * scale, y - 9 * scale);

      ctx.fillStyle = isSelected ? '#2ecc71' : (unlocked ? '#aaa' : '#e67e22');
      ctx.font = `${12 * scale}px sans-serif`;
      const subText = isSelected
        ? '✓ 使用中'
        : (unlocked ? '已解鎖・點擊換上' : `🔒 累計 ${skin.unlockWords} 個單字解鎖`);
      ctx.fillText(subText, cx + 10 * scale, y + 12 * scale);

      _skinSelectButtons.push({
        action: 'select', value: skin.id, unlocked,
        x: cx - btnW / 2, y: y - btnH / 2, w: btnW, h: btnH,
      });
      y += btnH + gap;
    });

    y += 10 * scale;
    const backW = 140 * scale, backH = 40 * scale;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    _roundRect(cx - backW / 2, y - backH / 2, backW, backH, 8 * scale);
    ctx.fill();
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ddd';
    ctx.font = `bold ${15 * scale}px sans-serif`;
    ctx.fillText('← 返回', cx, y);
    _skinSelectButtons.push({ action: 'back', x: cx - backW / 2, y: y - backH / 2, w: backW, h: backH });

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 設定畫面
  // ══════════════════════════════════════
  function drawSettings(settings) {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    let y = 60 * scale;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${24 * scale}px sans-serif`;
    ctx.fillText('⚙ 設定', cx, y);
    y += 60 * scale;

    ctx.fillStyle = '#aaa';
    ctx.font = `${16 * scale}px sans-serif`;
    ctx.fillText('難度模式', cx, y);
    y += 35 * scale;

    const optW = 140 * scale, optH = 40 * scale, gap = 10 * scale;
    _settingsButtons = [];

    const diffOpts = [
      { text: '😊 簡單', value: Config.DIFFICULTY.EASY },
      { text: '💪 困難', value: Config.DIFFICULTY.HARD },
    ];
    diffOpts.forEach((opt, i) => {
      const ox = cx + (i === 0 ? -(optW + gap / 2) : gap / 2);
      const isActive = settings.difficulty === opt.value;
      ctx.fillStyle = isActive ? 'rgba(46,204,113,0.3)' : 'rgba(255,255,255,0.05)';
      _roundRect(ox, y - optH / 2, optW, optH, 8 * scale);
      ctx.fill();
      ctx.strokeStyle = isActive ? '#2ecc71' : '#555';
      ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = isActive ? '#2ecc71' : '#999';
      ctx.font = `bold ${15 * scale}px sans-serif`;
      ctx.fillText(opt.text, ox + optW / 2, y);
      _settingsButtons.push({ action: 'difficulty', value: opt.value, x: ox, y: y - optH / 2, w: optW, h: optH });
    });
    y += 60 * scale;

    ctx.fillStyle = '#aaa';
    ctx.font = `${16 * scale}px sans-serif`;
    ctx.fillText('操控模式（手機）', cx, y);
    y += 35 * scale;

    const ctrlOpts = [
      { text: '👆 滑動', value: Config.CONTROL.SWIPE },
      { text: '🎮 按鈕', value: Config.CONTROL.DPAD },
    ];
    ctrlOpts.forEach((opt, i) => {
      const ox = cx + (i === 0 ? -(optW + gap / 2) : gap / 2);
      const isActive = settings.control === opt.value;
      ctx.fillStyle = isActive ? 'rgba(46,204,113,0.3)' : 'rgba(255,255,255,0.05)';
      _roundRect(ox, y - optH / 2, optW, optH, 8 * scale);
      ctx.fill();
      ctx.strokeStyle = isActive ? '#2ecc71' : '#555';
      ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = isActive ? '#2ecc71' : '#999';
      ctx.font = `bold ${15 * scale}px sans-serif`;
      ctx.fillText(opt.text, ox + optW / 2, y);
      _settingsButtons.push({ action: 'control', value: opt.value, x: ox, y: y - optH / 2, w: optW, h: optH });
    });
    y += 58 * scale;

    ctx.fillStyle = '#aaa';
    ctx.font = `${16 * scale}px sans-serif`;
    ctx.fillText('聲音設定', cx, y);
    y += 35 * scale;

    const muteOpts = [
      { text: '🔊 開啟', value: false },
      { text: '🔇 靜音', value: true },
    ];
    muteOpts.forEach((opt, i) => {
      const ox = cx + (i === 0 ? -(optW + gap / 2) : gap / 2);
      const isActive = Boolean(settings.muted) === opt.value;
      ctx.fillStyle = isActive ? 'rgba(46,204,113,0.3)' : 'rgba(255,255,255,0.05)';
      _roundRect(ox, y - optH / 2, optW, optH, 8 * scale);
      ctx.fill();
      ctx.strokeStyle = isActive ? '#2ecc71' : '#555';
      ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = isActive ? '#2ecc71' : '#999';
      ctx.font = `bold ${15 * scale}px sans-serif`;
      ctx.fillText(opt.text, ox + optW / 2, y);
      _settingsButtons.push({ action: 'mute', value: opt.value, x: ox, y: y - optH / 2, w: optW, h: optH });
    });
    y += 65 * scale;

    const backW = 160 * scale, backH = 42 * scale;
    ctx.fillStyle = 'rgba(46,204,113,0.12)';
    _roundRect(cx - backW / 2, y - backH / 2, backW, backH, 8 * scale);
    ctx.fill();
    ctx.strokeStyle = '#2ecc71'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${16 * scale}px sans-serif`;
    ctx.fillText('← 返回', cx, y);
    _settingsButtons.push({ action: 'back', x: cx - backW / 2, y: y - backH / 2, w: backW, h: backH });

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 遊戲說明
  // ══════════════════════════════════════
  function drawHelp() {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    let y = 42 * scale;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#2ecc71';
    ctx.font = `bold ${22 * scale}px sans-serif`;
    ctx.fillText('❓ 遊戲說明', cx, y);
    y += 38 * scale;

    const lines = [
      '🐍 操控蛇蛇，依序吃下字母拼出英文單字',
      '🌀 地圖四邊可穿牆，撞到自己或對手才扣命',
      '',
      '🎯 吃對字母 → 蛇變長、得分與累積 Combo',
      '✗  吃錯字母 → 保留進度、重置 Combo（1.5s無敵）',
      '',
      '💎 限時道具：⚡雙倍積分 / 🐢減速 / ❄️冰凍AI',
      '🎮 模式：單人冒險・🎧聽力盲拼・⚔️AI對戰・📝錯題特訓',
      '🎨 累計學會單字可解鎖熊貓蛇、黃金龍造型！',
      '',
      '⌨ 鍵盤：方向鍵 / WASD 移動，R 鍵重聽發音',
      '📱 手機：滑動或搖桿，點右上角 🔊 重聽 / ⏸ 暫停',
    ];

    ctx.fillStyle = '#ddd';
    ctx.font = `${12.5 * scale}px sans-serif`;
    lines.forEach(line => {
      if (line === '') { y += 8 * scale; return; }
      ctx.fillText(line, cx, y);
      y += 22 * scale;
    });

    y += 18 * scale;
    const backW = 160 * scale, backH = 40 * scale;
    ctx.fillStyle = 'rgba(46,204,113,0.12)';
    _roundRect(cx - backW / 2, y - backH / 2, backW, backH, 8 * scale);
    ctx.fill();
    ctx.strokeStyle = '#2ecc71'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${16 * scale}px sans-serif`;
    ctx.fillText('← 返回', cx, y);
    _helpBackButton = { x: cx - backW / 2, y: y - backH / 2, w: backW, h: backH };

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 畫面震動
  // ══════════════════════════════════════
  let _shakeTime = 0;
  function triggerShake() { _shakeTime = Date.now(); }
  function getShakeOffset() {
    const elapsed = Date.now() - _shakeTime;
    if (elapsed > 300) return { x: 0, y: 0 };
    const intensity = (1 - elapsed / 300) * 5;
    return {
      x: (Math.random() - 0.5) * intensity,
      y: (Math.random() - 0.5) * intensity,
    };
  }

  // Getter
  function getMenuButtons() { return _menuButtons; }
  function getSettingsButtons() { return _settingsButtons; }
  function getHelpBackButton() { return _helpBackButton; }
  function getLevelSelectButtons() { return _levelSelectButtons; }
  function getSkinSelectButtons() { return _skinSelectButtons; }
  function getPauseButton() { return _pauseButton; }
  function getSpeakButton() { return _speakButton; }
  function getPauseButtons() { return _pauseButtons; }

  return {
    init, drawHUD, drawBoard, drawSnake, drawLetters,
    drawPreview, drawPause, drawWordCompleteOverlay, drawWrongCountdown, drawSpelling, drawLevelClear, drawGameOver,
    drawMenu, drawLevelSelect, drawSkinSelect, drawSettings, drawHelp,
    triggerShake, getShakeOffset,
    getMenuButtons, getSettingsButtons, getHelpBackButton,
    getLevelSelectButtons, getSkinSelectButtons, getPauseButton, getSpeakButton, getPauseButtons,
  };
})();
