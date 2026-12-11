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
  let _gameOverButtons = [];

  const _imgIcons = {};
  function _preloadIcons() {
    const map = {
      heart: 'assets/sprites/ui_heart.svg',
      pause: 'assets/sprites/ui_pause.svg',
      speaker: 'assets/sprites/ui_sound_on.svg',
      mute: 'assets/sprites/ui_sound_off.svg',
      swords: 'assets/sprites/ui_swords.svg',
      home: 'assets/sprites/ui_home.svg',
      book: 'assets/sprites/ui_book.svg',
      check: 'assets/sprites/ui_check.svg',
      trophy: 'assets/sprites/ui_trophy.svg',
      double: 'assets/images/item_lightning.webp',
      slow: 'assets/images/gem_slow.webp',
      freeze: 'assets/images/gem_ice.webp',
    };
    for (const [k, src] of Object.entries(map)) {
      const img = new Image();
      img.src = src;
      _imgIcons[k] = img;
    }
  }

  function init(c, context) {
    canvas = c;
    ctx = context;
    _preloadIcons();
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

  // 自繪向量圖示 + 預載 SVG/WebP 圖示（取代低質感系統 Emoji）
  function _drawIcon(type, cx, cy, s, color = '#fff', alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const img = _imgIcons[type];
    if (img && img.complete && img.naturalWidth > 0) {
      const drawS = s * 1.42;
      ctx.drawImage(img, cx - drawS / 2, cy - drawS / 2, drawS, drawS);
      ctx.restore();
      return;
    }
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.5, s * 0.14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (type === 'heart') {
      const r = s * 0.45;
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.85);
      ctx.bezierCurveTo(cx - r * 1.4, cy - r * 0.1, cx - r * 0.8, cy - r * 1.15, cx, cy - r * 0.35);
      ctx.bezierCurveTo(cx + r * 0.8, cy - r * 1.15, cx + r * 1.4, cy - r * 0.1, cx, cy + r * 0.85);
      ctx.fill();
    } else if (type === 'pause') {
      const bw = s * 0.2, bh = s * 0.65, gap = s * 0.16;
      ctx.fillRect(cx - gap - bw / 2, cy - bh / 2, bw, bh);
      ctx.fillRect(cx + gap - bw / 2, cy - bh / 2, bw, bh);
    } else if (type === 'speaker' || type === 'mute') {
      const r = s * 0.38;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.9, cy - r * 0.4);
      ctx.lineTo(cx - r * 0.3, cy - r * 0.4);
      ctx.lineTo(cx + r * 0.35, cy - r * 0.95);
      ctx.lineTo(cx + r * 0.35, cy + r * 0.95);
      ctx.lineTo(cx - r * 0.3, cy + r * 0.4);
      ctx.lineTo(cx - r * 0.9, cy + r * 0.4);
      ctx.closePath();
      ctx.fill();
      if (type === 'speaker') {
        ctx.beginPath();
        ctx.arc(cx + r * 0.45, cy, r * 0.5, -Math.PI / 3, Math.PI / 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + r * 0.45, cy, r * 0.85, -Math.PI / 3, Math.PI / 3);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.6, cy - r * 0.45);
        ctx.lineTo(cx + r * 1.15, cy + r * 0.45);
        ctx.moveTo(cx + r * 1.15, cy - r * 0.45);
        ctx.lineTo(cx + r * 0.6, cy + r * 0.45);
        ctx.stroke();
      }
    } else if (type === 'play') {
      const r = s * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy - r * 0.8);
      ctx.lineTo(cx + r * 0.85, cy);
      ctx.lineTo(cx - r * 0.55, cy + r * 0.8);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'headphones') {
      const r = s * 0.42;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, 0);
      ctx.stroke();
      ctx.fillRect(cx - r - s * 0.08, cy - s * 0.05, s * 0.2, s * 0.38);
      ctx.fillRect(cx + r - s * 0.12, cy - s * 0.05, s * 0.2, s * 0.38);
    } else if (type === 'swords') {
      const r = s * 0.46;
      // 兩把交叉長劍（含劍身、劍格與劍柄）
      [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(dir * Math.PI / 4);
        // 劍身
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(0, r * 0.65);
        ctx.stroke();
        // 劍格（橫槓）
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, r * 0.32);
        ctx.lineTo(r * 0.34, r * 0.32);
        ctx.stroke();
        ctx.restore();
      });
    } else if (type === 'crown') {
      const r = s * 0.44;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + r * 0.55);
      ctx.lineTo(cx - r, cy - r * 0.45);
      ctx.lineTo(cx - r * 0.35, cy + r * 0.05);
      ctx.lineTo(cx, cy - r * 0.65);
      ctx.lineTo(cx + r * 0.35, cy + r * 0.05);
      ctx.lineTo(cx + r, cy - r * 0.45);
      ctx.lineTo(cx + r, cy + r * 0.55);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'gear') {
      const r = s * 0.34;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.lineTo(cx + Math.cos(a) * (r + s * 0.16), cy + Math.sin(a) * (r + s * 0.16));
        ctx.stroke();
      }
    } else if (type === 'help') {
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = `bold ${s * 0.58}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', cx, cy + s * 0.04);
    } else if (type === 'home') {
      const r = s * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx, cy - r * 0.85);
      ctx.lineTo(cx + r, cy);
      ctx.stroke();
      ctx.strokeRect(cx - r * 0.62, cy, r * 1.24, r * 0.78);
    } else if (type === 'mail') {
      const rw = s * 0.84, rh = s * 0.58;
      ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
      ctx.beginPath();
      ctx.moveTo(cx - rw / 2, cy - rh / 2);
      ctx.lineTo(cx, cy + rh * 0.12);
      ctx.lineTo(cx + rw / 2, cy - rh / 2);
      ctx.stroke();
    } else if (type === 'lock') {
      const rw = s * 0.64, rh = s * 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy - rh * 0.35, rw * 0.32, Math.PI, 0);
      ctx.stroke();
      ctx.fillRect(cx - rw / 2, cy - rh * 0.2, rw, rh);
    } else if (type === 'check') {
      const r = s * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.75, cy + r * 0.05);
      ctx.lineTo(cx - r * 0.15, cy + r * 0.65);
      ctx.lineTo(cx + r * 0.8, cy - r * 0.55);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 統一「積木立體按鈕」繪製器（含底部 3px 陰影厚度與向量圖示）
  function _drawToyButton(x, y, w, h, r, color, text, opts = {}) {
    const scale = _w() / 400;
    const depth = (opts.disabled ? 1 : 3) * scale;
    const bgAlpha = opts.active ? 0.28 : (opts.disabled ? 0.08 : 0.16);

    ctx.save();
    // 底部立體陰影邊
    ctx.fillStyle = opts.disabled ? 'rgba(0,0,0,0.4)' : color;
    ctx.globalAlpha = opts.disabled ? 0.4 : 0.45;
    _roundRect(x, y + depth, w, h, r);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 按鈕本體（深海藍底 + 色調疊加）
    ctx.fillStyle = '#131d2e';
    _roundRect(x, y, w, h, r);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.globalAlpha = bgAlpha;
    _roundRect(x, y, w, h, r);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = opts.disabled ? '#475569' : color;
    ctx.lineWidth = (opts.active ? 2.5 : 1.8) * scale;
    ctx.stroke();

    const cx = x + w / 2;
    const cy = y + h / 2;
    const fontSize = (opts.fontSize || 15) * scale;

    if (opts.sub) {
      // 雙行文字（主標題 + 副標）
      const textX = opts.icon ? x + 32 * scale : cx;
      ctx.textAlign = opts.icon ? 'left' : 'center';
      ctx.textBaseline = 'middle';
      if (opts.icon) _drawIcon(opts.icon, x + 16 * scale, cy, 14 * scale, opts.disabled ? '#64748b' : color);
      ctx.fillStyle = opts.disabled ? '#64748b' : '#f8fafc';
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillText(text, textX, cy - 8 * scale);
      ctx.fillStyle = opts.disabled ? '#475569' : '#94a3b8';
      ctx.font = `${10.5 * scale}px sans-serif`;
      ctx.fillText(opts.sub, textX, cy + 10 * scale);
    } else if (opts.stackedIcon) {
      // 上圖下文（3 欄小工具卡）
      _drawIcon(opts.stackedIcon, cx, cy - 11 * scale, 20 * scale, color);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillText(text, cx, cy + 13 * scale);
    } else if (opts.icon) {
      // 左圖右文（自動置中整組，圖示與字高比例協調）
      ctx.font = `bold ${fontSize}px sans-serif`;
      const tw = ctx.measureText(text).width;
      const iconS = (opts.iconSize || Math.round((opts.fontSize || 15) * 1.25)) * scale;
      const gap = 8 * scale;
      const startX = cx - (iconS + gap + tw) / 2;
      _drawIcon(opts.icon, startX + iconS / 2, cy, iconS, opts.iconColor || color);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = opts.textColor || '#f8fafc';
      ctx.fillText(text, startX + iconS + gap, cy);
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = opts.textColor || '#f8fafc';
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillText(text, cx, cy);
    }
    ctx.restore();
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
      const m = 8 * scale;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      _roundRect(m, m, w - m * 2, h - m * 2, 14 * scale);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = Config.COLORS.hudBg;
      ctx.fillRect(0, 0, w, h);
    }

    const pad = 14 * scale;
    ctx.textBaseline = 'middle';
    const row1Y = h * 0.30;

    // 生命愛心（使用 SVG 圖示，空心半透明）
    const heartSize = 15 * scale;
    for (let i = 0; i < Config.LIVES.max; i++) {
      _drawIcon('heart', pad + 6 * scale + i * (heartSize + 5 * scale), row1Y, heartSize,
        i < lives ? Config.COLORS.heartFull : Config.COLORS.heartEmpty, i < lives ? 1 : 0.25);
    }

    // Level 膠囊徽章
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    _roundRect(w * 0.27, row1Y - 11 * scale, 48 * scale, 22 * scale, 11 * scale);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `bold ${12 * scale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`LV.${level}`, w * 0.27 + 24 * scale, row1Y);

    // Score（對戰模式顯示雙方比數）
    if (vsInfo && vsInfo.active) {
      ctx.font = `bold ${13 * scale}px sans-serif`;
      ctx.fillStyle = '#60a5fa';
      ctx.fillText(`你 ${Scoring.getScore()}`, w * 0.52, row1Y);
      ctx.fillStyle = '#64748b';
      ctx.fillText(':', w * 0.60, row1Y);
      ctx.fillStyle = '#ff7f50';
      ctx.fillText(`${vsInfo.aiScore} AI`, w * 0.69, row1Y);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${16 * scale}px sans-serif`;
      ctx.fillText(`${Scoring.getScore()}`, w * 0.54, row1Y);
    }

    // Combo 膠囊
    const mult = Scoring.getMultiplier();
    if (mult > 1 && !(vsInfo && vsInfo.active)) {
      ctx.fillStyle = 'rgba(241,196,15,0.2)';
      _roundRect(w * 0.63, row1Y - 10 * scale, 36 * scale, 20 * scale, 10 * scale);
      ctx.fill();
      ctx.fillStyle = Config.COLORS.comboText;
      ctx.font = `bold ${12 * scale}px sans-serif`;
      ctx.fillText(`×${mult}`, w * 0.63 + 18 * scale, row1Y);
    }

    // 暫停按鈕（右上角）與重聽發音按鈕（其左側，向量繪製）
    const btnSize = 26 * scale;
    const btnX = w - btnSize - pad;
    const btnY = row1Y - btnSize / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    _roundRect(btnX, btnY, btnSize, btnSize, 7 * scale);
    ctx.fill();
    _drawIcon('pause', btnX + btnSize / 2, row1Y, 13 * scale, '#fff');
    _pauseButton = { x: btnX, y: btnY, w: btnSize, h: btnSize };

    const speakX = btnX - btnSize - 6 * scale;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    _roundRect(speakX, btnY, btnSize, btnSize, 7 * scale);
    ctx.fill();
    _drawIcon('speaker', speakX + btnSize / 2, row1Y, 14 * scale, '#fff');
    _speakButton = { x: speakX, y: btnY, w: btnSize, h: btnSize };

    // 第二行：單字任務列
    if (word) {
      const row2Y = h * 0.69;
      const wordUpper = word.word.toUpperCase();

      // 中文提示膠囊
      const zhW = Math.min(82 * scale, Math.max(48 * scale, word.translation.length * 14 * scale + 16 * scale));
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      _roundRect(pad, row2Y - 11 * scale, zhW, 22 * scale, 8 * scale);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.font = `bold ${11.5 * scale}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(word.translation, pad + zhW / 2, row2Y);

      // 字母進度（目標字母帶金底圓角框）
      const charW = Math.min(21 * scale, (w * 0.55) / wordUpper.length);
      const totalW = charW * wordUpper.length;
      const startX = Math.max(pad + zhW + 14 * scale, (w - totalW) / 2 + charW / 2);
      for (let i = 0; i < wordUpper.length; i++) {
        const x = startX + i * charW;
        const displayChar = (listeningMode && i >= letterIndex) ? '_' : wordUpper[i];
        if (i < letterIndex) {
          ctx.fillStyle = '#2ecc71';
          ctx.font = `bold ${15 * scale}px sans-serif`;
        } else if (i === letterIndex) {
          ctx.fillStyle = 'rgba(241,196,15,0.22)';
          _roundRect(x - charW * 0.42, row2Y - 11 * scale, charW * 0.84, 22 * scale, 5 * scale);
          ctx.fill();
          ctx.fillStyle = '#f1c40f';
          ctx.font = `bold ${16 * scale}px sans-serif`;
        } else {
          ctx.fillStyle = '#64748b';
          ctx.font = `bold ${14 * scale}px sans-serif`;
        }
        ctx.fillText(displayChar, x, row2Y);
      }

      // 道具 Buff 膠囊標籤（右側，附圖示）
      if (typeof Powerups !== 'undefined') {
        const badges = Powerups.getActiveBadges();
        if (badges.length > 0) {
          const pillW = 66 * scale;
          const pillX = w - pad - pillW;
          ctx.fillStyle = 'rgba(241,196,15,0.2)';
          _roundRect(pillX, row2Y - 10 * scale, pillW, 20 * scale, 10 * scale);
          ctx.fill();
          const bType = Powerups.isDoubleActive() ? 'double' : (Powerups.isSlowActive() ? 'slow' : 'freeze');
          _drawIcon(bType, pillX + 12 * scale, row2Y, 13 * scale, '#f1c40f');
          ctx.fillStyle = '#f1c40f';
          ctx.font = `bold ${10.5 * scale}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(badges[0], pillX + 42 * scale, row2Y);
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
    ctx.fillText(listeningMode ? '聽音拼字' : word.word.toUpperCase(), cx, cy - 40 * scale);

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
    ctx.fillText('遊戲已暫停', cx, cy - 65 * scale);

    const btnW = 200 * scale, btnH = 44 * scale;
    const btns = [
      { text: '繼續遊戲', icon: 'play', y: cy - 5 * scale, action: 'resume', color: '#2ecc71' },
      { text: '回到主畫面', icon: 'home', y: cy + 55 * scale, action: 'menu', color: '#e74c3c' },
    ];

    _pauseButtons = [];
    btns.forEach(btn => {
      ctx.fillStyle = btn.color === '#e74c3c' ? 'rgba(231,76,60,0.16)' : 'rgba(46,204,113,0.16)';
      _roundRect(cx - btnW / 2, btn.y - btnH / 2, btnW, btnH, 10 * scale);
      ctx.fill();
      ctx.strokeStyle = btn.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      _drawIcon(btn.icon, cx - 54 * scale, btn.y, 15 * scale, btn.color);
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${16 * scale}px sans-serif`;
      ctx.fillText(btn.text, cx + 10 * scale, btn.y);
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
    ctx.fillText(`${word.word.toUpperCase()} = ${word.translation}`, cx, cy);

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
    ctx.fillText('吃錯了！保留進度繼續', cx, cy - 35 * scale);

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

    // 向量打勾標記
    _drawIcon('check', cx, cy - 70 * scale, 24 * scale, '#2ecc71');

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
    ctx.fillText(`LEVEL ${level} 過關！`, cx, cy - 15 * scale);

    ctx.fillStyle = '#fff';
    ctx.font = `${18 * scale}px sans-serif`;
    ctx.fillText(`+200 過關獎勵`, cx, cy + 25 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // 遊戲結束（戰報卡片 + 再玩一次 / 回主畫面雙按鈕）
  function drawGameOver(highScore = 0, isNewRecord = false, missedWords = [], vsInfo = null) {
    _drawOverlay(0.82);
    const w = _w(), h = _h();
    const cx = w / 2, cy = h / 2;
    const scale = w / 400;

    const hasMissed = missedWords.length > 0;
    const cardW = 340 * scale;
    const cardH = (hasMissed ? 430 : 320) * scale;
    const cardX = cx - cardW / 2;
    const cardY = cy - cardH / 2;

    // 戰報卡片底板
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    _roundRect(cardX, cardY, cardW, cardH, 16 * scale);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let y = cardY + 34 * scale;
    if (isNewRecord || (vsInfo && vsInfo.active && Scoring.getScore() > vsInfo.aiScore)) {
      _drawIcon('trophy', cx - 72 * scale, y, 22 * scale, '#f1c40f');
    }
    if (vsInfo && vsInfo.active) {
      const pScore = Scoring.getScore();
      const aScore = vsInfo.aiScore;
      const winText = pScore > aScore ? '你贏過 AI 了！' : (pScore === aScore ? '平手！勢均力敵' : 'AI 略勝一籌！');
      ctx.fillStyle = pScore >= aScore ? '#2ecc71' : '#ff7f50';
      ctx.font = `bold ${22 * scale}px sans-serif`;
      ctx.fillText(winText, cx, y);
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${22 * scale}px sans-serif`;
      ctx.fillText('冒險結算', cx, y);
    }
    y += 26 * scale;

    if (isNewRecord) {
      ctx.fillStyle = 'rgba(46,204,113,0.2)';
      _roundRect(cx - 56 * scale, y - 10 * scale, 112 * scale, 20 * scale, 10 * scale);
      ctx.fill();
      ctx.fillStyle = '#2ecc71';
      ctx.font = `bold ${11 * scale}px sans-serif`;
      ctx.fillText('NEW RECORD!', cx, y);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${12 * scale}px sans-serif`;
      ctx.fillText(`本局學會 ${Scoring.getWordsCompleted()} 個單字`, cx, y);
    }
    y += 38 * scale;

    // 三欄數據卡
    const boxW = 94 * scale, boxH = 56 * scale, boxGap = 10 * scale;
    const stats = vsInfo && vsInfo.active
      ? [
          { label: '你的分數', val: `${Scoring.getScore()}`, color: '#60a5fa' },
          { label: 'AI 分數', val: `${vsInfo.aiScore}`, color: '#ff7f50' },
          { label: '最高連擊', val: `×${Scoring.getMaxCombo() >= 2 ? Scoring.getMaxCombo() : '-'}`, color: '#f1c40f' },
        ]
      : [
          { label: '本局分數', val: `${Scoring.getScore()}`, color: '#2ecc71' },
          { label: '最高紀錄', val: `${highScore}`, color: '#f1c40f' },
          { label: '最高連擊', val: `×${Scoring.getMaxCombo() >= 2 ? Scoring.getMaxCombo() : '-'}`, color: '#60a5fa' },
        ];

    stats.forEach((st, i) => {
      const bx = cx + (i - 1) * (boxW + boxGap) - boxW / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      _roundRect(bx, y - boxH / 2, boxW, boxH, 10 * scale);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${11 * scale}px sans-serif`;
      ctx.fillText(st.label, bx + boxW / 2, y - 11 * scale);
      ctx.fillStyle = st.color;
      ctx.font = `bold ${18 * scale}px sans-serif`;
      ctx.fillText(st.val, bx + boxW / 2, y + 11 * scale);
    });
    y += 52 * scale;

    if (hasMissed) {
      ctx.fillStyle = '#e74c3c';
      ctx.font = `bold ${13 * scale}px sans-serif`;
      ctx.fillText('本局錯題回顧', cx, y);
      y += 20 * scale;
      const previewList = missedWords.slice(0, 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `${12.5 * scale}px sans-serif`;
      previewList.forEach(item => {
        ctx.fillText(`${item.word} — ${item.translation}`, cx, y);
        y += 19 * scale;
      });
      if (missedWords.length > 4) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`...還有 ${missedWords.length - 4} 個單字`, cx, y);
        y += 18 * scale;
      }
      y += 12 * scale;
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${13 * scale}px sans-serif`;
      ctx.fillText('表現很棒，繼續挑戰更高分吧！', cx, y + 10 * scale);
      y += 40 * scale;
    }

    // 雙按鈕：再玩一次 / 回主畫面
    const btnW = 136 * scale, btnH = 44 * scale, btnGap = 14 * scale;
    const btnY = cardY + cardH - 36 * scale - btnH / 2;
    const replayX = cx - btnW - btnGap / 2;
    const menuX = cx + btnGap / 2;

    _drawToyButton(replayX, btnY, btnW, btnH, 10 * scale, '#2ecc71', '再玩一次', { icon: 'play', fontSize: 15 });
    _drawToyButton(menuX, btnY, btnW, btnH, 10 * scale, '#64748b', '回主畫面', { icon: 'home', fontSize: 15 });

    _gameOverButtons = [
      { action: 'replay', x: replayX, y: btnY, w: btnW, h: btnH },
      { action: 'menu', x: menuX, y: btnY, w: btnW, h: btnH },
    ];

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 主選單
  // ══════════════════════════════════════
  function _drawMenuBackdrop(w, h) {
    ctx.fillStyle = (typeof Scene3D !== 'undefined' && Scene3D.isAvailable())
      ? 'rgba(15, 23, 42, 0.72)'
      : '#1a1a2e';
    ctx.fillRect(0, 0, w, h);
  }

  function drawMenu(settings, stats = null) {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    const contentW = 336 * scale;
    let y = h * 0.085;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 主標題（帶立體陰影）
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.font = `bold ${34 * scale}px sans-serif`;
    ctx.fillText('蛇蛇單字冒險', cx, y + 3 * scale);
    ctx.fillStyle = '#2ecc71';
    ctx.fillText('蛇蛇單字冒險', cx, y);
    y += 32 * scale;

    // 膠囊副標
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    _roundRect(cx - 100 * scale, y - 10 * scale, 200 * scale, 20 * scale, 10 * scale);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `bold ${10.5 * scale}px sans-serif`;
    ctx.fillText('SNAKE WORD ADVENTURE', cx, y);
    y += 26 * scale;

    // 冒險檔案狀態卡
    const statH = 50 * scale;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    _roundRect(cx - contentW / 2, y, contentW, statH, 14 * scale);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const sData = stats || { totalWords: 0, bestScore: 0, skinName: '冒險藍蛇' };
    const statCols = [
      { label: '累計單字', val: `${sData.totalWords}`, color: '#2ecc71' },
      { label: '最高紀錄', val: `${sData.bestScore}`, color: '#f1c40f' },
      { label: '目前造型', val: sData.skinName, color: '#60a5fa' },
    ];
    statCols.forEach((sc, i) => {
      const sx = cx + (i - 1) * (contentW / 3);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${10 * scale}px sans-serif`;
      ctx.fillText(sc.label, sx, y + 16 * scale);
      ctx.fillStyle = sc.color;
      ctx.font = `bold ${(i === 2 ? 12.5 : 15) * scale}px sans-serif`;
      ctx.fillText(sc.val, sx, y + 35 * scale);
    });

    y += statH + 20 * scale;
    _menuButtons = [];

    // 三種遊戲模式各自獨立一排（全寬積木按鈕）
    const modeH = 50 * scale, modeGap = 12 * scale;
    const modes = [
      { text: '單人冒險', icon: 'play', color: '#2ecc71', action: 'start_solo' },
      { text: 'AI 對戰模式', icon: 'swords', color: '#ff6b35', action: 'start_vs_ai' },
      { text: '聽力盲拼', icon: 'headphones', color: '#3498db', action: 'start_listening' },
    ];
    modes.forEach(m => {
      _drawToyButton(cx - contentW / 2, y, contentW, modeH, 13 * scale, m.color, m.text, {
        icon: m.icon, fontSize: 17, iconSize: 21,
      });
      _menuButtons.push({ action: m.action, x: cx - contentW / 2, y, w: contentW, h: modeH });
      y += modeH + modeGap;
    });

    y += 4 * scale;

    // 功能工具列：造型圖鑑 | 設定 | 遊戲說明（三欄上圖下文）
    const toolGap = 12 * scale;
    const toolW = (contentW - toolGap * 2) / 3, toolH = 56 * scale;
    const tools = [
      { text: '造型', icon: 'crown', color: '#f1c40f', action: 'skins' },
      { text: '設定', icon: 'gear', color: '#1abc9c', action: 'settings' },
      { text: '說明', icon: 'help', color: '#9b59b6', action: 'help' },
    ];
    tools.forEach((t, i) => {
      const tx = cx - contentW / 2 + i * (toolW + toolGap);
      _drawToyButton(tx, y, toolW, toolH, 12 * scale, t.color, t.text, {
        stackedIcon: t.icon, fontSize: 13.5,
      });
      _menuButtons.push({ action: t.action, x: tx, y, w: toolW, h: toolH });
    });

    // 底部功能列（固定在下方呼吸空間）
    const footY = Math.max(y + toolH + 34 * scale, h * 0.84);
    const smallBtnW = 116 * scale, smallBtnH = 36 * scale, smallGap = 14 * scale;
    const footBtns = [
      { text: '回首頁', icon: 'home', action: 'home' },
      { text: '聯絡作者', icon: 'mail', action: 'contact' },
    ];
    const footTotalW = footBtns.length * smallBtnW + (footBtns.length - 1) * smallGap;
    const footStartX = cx - footTotalW / 2 + smallBtnW / 2;

    footBtns.forEach((btn, i) => {
      const bx = footStartX + i * (smallBtnW + smallGap);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      _roundRect(bx - smallBtnW / 2, footY - smallBtnH / 2, smallBtnW, smallBtnH, 9 * scale);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      _drawIcon(btn.icon, bx - 30 * scale, footY, 14 * scale, '#cbd5e1');
      ctx.fillStyle = '#cbd5e1';
      ctx.font = `${12.5 * scale}px sans-serif`;
      ctx.fillText(btn.text, bx + 8 * scale, footY);
      _menuButtons.push({
        action: btn.action,
        x: bx - smallBtnW / 2, y: footY - smallBtnH / 2, w: smallBtnW, h: smallBtnH,
      });
    });

    // 版權資訊
    const infoY = footY + 34 * scale;
    ctx.fillStyle = '#64748b';
    ctx.font = `${10 * scale}px sans-serif`;
    ctx.fillText('作者：小魚爹  ·  v1.0', cx, infoY);
    ctx.fillText('© 2026 小魚爹學習樂園  nickblog.space', cx, infoY + 15 * scale);

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 單字難度選擇（2×3 網格 + 錯題特訓）
  // ══════════════════════════════════════
  function drawLevelSelect(wrongHistoryCount = 0) {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    let y = 52 * scale;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#2ecc71';
    ctx.font = `bold ${24 * scale}px sans-serif`;
    ctx.fillText('選擇單字難度', cx, y);
    y += 50 * scale;

    const gridLevels = [
      { text: '漸進挑戰', sub: '國小升至多益', value: 'progressive', color: '#1abc9c' },
      { text: '國小單字', sub: '基礎・323 題', value: 'elementary', color: '#2ecc71' },
      { text: '國中單字', sub: '進階・326 題', value: 'middle', color: '#3498db' },
      { text: '高中單字', sub: '核心・360 題', value: 'high', color: '#e67e22' },
      { text: '多益 600', sub: '商務・360 題', value: 'toeic600', color: '#9b59b6' },
      { text: '多益 999', sub: '高階・309 題', value: 'toeic999', color: '#e74c3c' },
    ];

    const colW = 154 * scale, cardH = 58 * scale, colGap = 12 * scale, rowGap = 14 * scale;
    _levelSelectButtons = [];

    gridLevels.forEach((lv, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = cx + (col === 0 ? -(colW + colGap / 2) : colGap / 2);
      const by = y + row * (cardH + rowGap);

      _drawToyButton(bx, by, colW, cardH, 12 * scale, lv.color, lv.text, {
        sub: lv.sub, fontSize: 15,
      });
      _levelSelectButtons.push({
        action: 'select', value: lv.value, x: bx, y: by, w: colW, h: cardH,
      });
    });

    y += 3 * (cardH + rowGap) + 4 * scale;

    // 錯題特訓（全寬）
    const fullW = colW * 2 + colGap, fullH = 50 * scale;
    const hasWrong = wrongHistoryCount > 0;
    _drawToyButton(cx - fullW / 2, y, fullW, fullH, 12 * scale, hasWrong ? '#f1c40f' : '#475569', '錯題特訓', {
      sub: hasWrong ? `複習錯題・目前 ${wrongHistoryCount} 題` : '目前尚無錯題紀錄',
      disabled: !hasWrong,
      fontSize: 15,
    });
    if (hasWrong) {
      _levelSelectButtons.push({
        action: 'select', value: 'wrong_review', x: cx - fullW / 2, y, w: fullW, h: fullH,
      });
    }

    y += fullH + 22 * scale;
    const backW = 140 * scale, backH = 40 * scale;
    _drawToyButton(cx - backW / 2, y, backW, backH, 10 * scale, '#64748b', '← 返回', { fontSize: 14 });
    _levelSelectButtons.push({ action: 'back', x: cx - backW / 2, y, w: backW, h: backH });

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 造型選擇畫面（上方 3D 展示窗 + 下方 2×2 卡片）
  // ══════════════════════════════════════
  function drawSkinSelect(selectedSkin, totalWordsLearned) {
    const w = _w(), h = _h();
    const is3D = typeof Scene3D !== 'undefined' && Scene3D.isAvailable();
    if (is3D) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, w, h);
    }

    const cx = w / 2;
    const scale = w / 400;
    let y = 44 * scale;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#f1c40f';
    ctx.font = `bold ${24 * scale}px sans-serif`;
    ctx.fillText('蛇蛇造型圖鑑', cx, y);
    y += 26 * scale;

    ctx.fillStyle = '#cbd5e1';
    ctx.font = `${13 * scale}px sans-serif`;
    ctx.fillText(`累計學會單字：${totalWordsLearned} 個`, cx, y);
    y += 24 * scale;

    // 3D 預覽窗（使用圓角 clip 再 clearRect，避免方形邊角突出，並加上柔和內框）
    const winW = 320 * scale, winH = 165 * scale;
    const winX = cx - winW / 2, winY = y;
    if (is3D) {
      ctx.save();
      _roundRect(winX, winY, winW, winH, 14 * scale);
      ctx.clip();
      ctx.clearRect(winX, winY, winW, winH);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    _roundRect(winX, winY, winW, winH, 14 * scale);
    ctx.stroke();

    y += winH + 20 * scale;

    // 2×2 造型卡片
    const cardW = 154 * scale, cardH = 62 * scale, colGap = 12 * scale, rowGap = 14 * scale;
    _skinSelectButtons = [];

    (Config.SKINS || []).forEach((skin, idx) => {
      const unlocked = totalWordsLearned >= skin.unlockWords;
      const isSelected = selectedSkin === skin.id;
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = cx + (col === 0 ? -(cardW + colGap / 2) : colGap / 2);
      const by = y + row * (cardH + rowGap);

      const subText = isSelected
        ? '使用中'
        : (unlocked ? '點擊換上' : `需 ${skin.unlockWords} 單字`);

      _drawToyButton(bx, by, cardW, cardH, 12 * scale, isSelected ? '#2ecc71' : skin.head, skin.name, {
        sub: subText,
        icon: unlocked ? (skin.id === 'golden' ? 'crown' : 'check') : 'lock',
        active: isSelected,
        disabled: !unlocked,
        fontSize: 14,
      });

      _skinSelectButtons.push({
        action: 'select', value: skin.id, unlocked, x: bx, y: by, w: cardW, h: cardH,
      });
    });

    y += 2 * (cardH + rowGap) + 10 * scale;
    const backW = 140 * scale, backH = 40 * scale;
    _drawToyButton(cx - backW / 2, y, backW, backH, 10 * scale, '#64748b', '← 返回', { fontSize: 14 });
    _skinSelectButtons.push({ action: 'back', x: cx - backW / 2, y, w: backW, h: backH });

    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // ══════════════════════════════════════
  // 設定畫面（統一毛玻璃面板 + 分段切換器）
  // ══════════════════════════════════════
  function drawSettings(settings) {
    const w = _w(), h = _h();
    _drawMenuBackdrop(w, h);

    const cx = w / 2;
    const scale = w / 400;
    let y = 55 * scale;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${24 * scale}px sans-serif`;
    ctx.fillText('設定', cx, y);
    y += 45 * scale;

    const panelW = 332 * scale, panelH = 330 * scale;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    _roundRect(cx - panelW / 2, y, panelW, panelH, 16 * scale);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const optW = 142 * scale, optH = 42 * scale, gap = 12 * scale;
    _settingsButtons = [];
    let sy = y + 32 * scale;

    const groups = [
      {
        title: '難度模式',
        action: 'difficulty',
        current: settings.difficulty,
        opts: [
          { text: '簡單（提示）', value: Config.DIFFICULTY.EASY },
          { text: '困難（無提示）', value: Config.DIFFICULTY.HARD },
        ],
      },
      {
        title: '操控模式（手機）',
        action: 'control',
        current: settings.control,
        opts: [
          { text: '滑動轉向', value: Config.CONTROL.SWIPE },
          { text: '虛擬搖桿', value: Config.CONTROL.DPAD },
        ],
      },
      {
        title: '聲音設定',
        action: 'mute',
        current: Boolean(settings.muted),
        opts: [
          { text: '開啟', icon: 'speaker', value: false },
          { text: '靜音', icon: 'mute', value: true },
        ],
      },
    ];

    groups.forEach(g => {
      ctx.fillStyle = '#94a3b8';
      ctx.font = `bold ${13 * scale}px sans-serif`;
      ctx.fillText(g.title, cx, sy);
      sy += 30 * scale;

      g.opts.forEach((opt, i) => {
        const ox = cx + (i === 0 ? -(optW + gap / 2) : gap / 2);
        const oy = sy - optH / 2;
        const isActive = g.current === opt.value;
        _drawToyButton(ox, oy, optW, optH, 10 * scale, isActive ? '#2ecc71' : '#475569', opt.text, {
          icon: opt.icon,
          active: isActive,
          fontSize: 13.5,
          textColor: isActive ? '#fff' : '#94a3b8',
          iconColor: isActive ? '#2ecc71' : '#94a3b8',
        });
        _settingsButtons.push({ action: g.action, value: opt.value, x: ox, y: oy, w: optW, h: optH });
      });
      sy += 70 * scale;
    });

    const backW = 150 * scale, backH = 42 * scale;
    const backY = y + panelH + 24 * scale;
    _drawToyButton(cx - backW / 2, backY, backW, backH, 10 * scale, '#2ecc71', '← 返回', { fontSize: 15 });
    _settingsButtons.push({ action: 'back', x: cx - backW / 2, y: backY, w: backW, h: backH });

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
    ctx.fillText('遊戲說明', cx, y);
    y += 38 * scale;

    const lines = [
      '• 操控蛇蛇，依序吃下字母拼出英文單字',
      '• 地圖四邊可穿牆，撞到自己或對手才扣命',
      '',
      '• 吃對字母：蛇變長、得分與累積 Combo',
      '• 吃錯字母：保留進度、重置 Combo（1.5s 無敵）',
      '',
      '• 限時道具：雙倍積分 / 減速 / 冰凍對手',
      '• 四大模式：單人・聽力盲拼・AI對戰・錯題特訓',
      '• 累計學會單字可解鎖熊貓蛇、黃金龍造型',
      '',
      '• 鍵盤：方向鍵 / WASD 移動，R 鍵重聽發音',
      '• 手機：滑動或搖桿，點右上角按鈕重聽或暫停',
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
  function getGameOverButtons() { return _gameOverButtons; }

  return {
    init, drawHUD, drawBoard, drawSnake, drawLetters,
    drawPreview, drawPause, drawWordCompleteOverlay, drawWrongCountdown, drawSpelling, drawLevelClear, drawGameOver,
    drawMenu, drawLevelSelect, drawSkinSelect, drawSettings, drawHelp,
    triggerShake, getShakeOffset,
    getMenuButtons, getSettingsButtons, getHelpBackButton,
    getLevelSelectButtons, getSkinSelectButtons, getPauseButton, getSpeakButton, getPauseButtons, getGameOverButtons,
  };
})();
