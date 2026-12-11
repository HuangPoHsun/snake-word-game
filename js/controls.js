/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   controls.js — 鍵盤 + 觸控控制系統
   DPAD 模式：虛擬搖桿，手指按下時出現、鬆手消失
   ════════════════════════════════════════════ */

const Controls = (() => {
  let mode = Config.CONTROL.SWIPE;
  let _onDirection = null;
  let _onPause = null;
  let _onConfirm = null;
  let _onSpeak = null;

  // 滑動觸控狀態
  let _touchStartX = 0;
  let _touchStartY = 0;
  let _swipeTurned = false;
  const MIN_SWIPE = 30;

  // 虛擬搖桿狀態
  let _joystickEl = null;
  let _joystickKnob = null;
  let _joystickActive = false;
  let _joystickOriginX = 0;
  let _joystickOriginY = 0;
  let _joystickTouchId = null;
  const JOYSTICK_RADIUS = 55;      // 底盤半徑
  const JOYSTICK_DEAD_ZONE = 15;   // 死區
  const JOYSTICK_KNOB_R = 28;      // 搖桿球半徑

  function init(onDirection, onPause, onConfirm, onSpeak) {
    _onDirection = onDirection;
    _onPause = onPause;
    _onConfirm = onConfirm;
    _onSpeak = onSpeak;

    document.addEventListener('keydown', _handleKey);

    const canvas = document.getElementById('gameCanvas');
    canvas.addEventListener('touchstart', _handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', _handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', _handleTouchEnd, { passive: false });

    _createJoystick();
    _updateControlMode();
  }

  function setMode(m) {
    mode = m;
    _updateControlMode();
  }

  function getMode() { return mode; }

  function _updateControlMode() {
    // 虛擬搖桿預設隱藏，按下才出現
    if (_joystickEl) _joystickEl.style.display = 'none';
  }

  // ── 鍵盤 ──
  function _handleKey(e) {
    switch (e.key) {
      case 'ArrowUp': case 'w': case 'W':
        e.preventDefault(); if (!e.repeat) _onDirection?.('up'); break;
      case 'ArrowDown': case 's': case 'S':
        e.preventDefault(); if (!e.repeat) _onDirection?.('down'); break;
      case 'ArrowLeft': case 'a': case 'A':
        e.preventDefault(); if (!e.repeat) _onDirection?.('left'); break;
      case 'ArrowRight': case 'd': case 'D':
        e.preventDefault(); if (!e.repeat) _onDirection?.('right'); break;
      case ' ': case 'p': case 'P':
        e.preventDefault(); _onPause?.(); break;
      case 'Enter':
        e.preventDefault(); _onConfirm?.(); break;
      case 'r': case 'R':
        e.preventDefault(); _onSpeak?.(); break;
    }
  }

  // ── 觸控 ──
  function _handleTouchStart(e) {
    e.preventDefault();

    if (mode === Config.CONTROL.SWIPE) {
      const touch = e.touches[0];
      _touchStartX = touch.clientX;
      _touchStartY = touch.clientY;
      _swipeTurned = false;
      return;
    }

    // DPAD 模式：虛擬搖桿
    if (mode === Config.CONTROL.DPAD && !_joystickActive) {
      const touch = e.touches[e.touches.length - 1]; // 最新的觸控點
      _joystickActive = true;
      _joystickTouchId = touch.identifier;
      _joystickOriginX = touch.clientX;
      _joystickOriginY = touch.clientY;

      // 顯示搖桿在手指位置
      _joystickEl.style.display = 'block';
      _joystickEl.style.left = (_joystickOriginX - JOYSTICK_RADIUS) + 'px';
      _joystickEl.style.top = (_joystickOriginY - JOYSTICK_RADIUS) + 'px';

      // 搖桿球歸中
      _joystickKnob.style.left = (JOYSTICK_RADIUS - JOYSTICK_KNOB_R) + 'px';
      _joystickKnob.style.top = (JOYSTICK_RADIUS - JOYSTICK_KNOB_R) + 'px';
    }
  }

  function _handleTouchMove(e) {
    e.preventDefault();

    if (mode === Config.CONTROL.SWIPE) {
      const touch = e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - _touchStartX;
      const dy = touch.clientY - _touchStartY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= MIN_SWIPE) {
        if (Math.abs(dx) > Math.abs(dy)) {
          _onDirection?.(dx > 0 ? 'right' : 'left');
        } else {
          _onDirection?.(dy > 0 ? 'down' : 'up');
        }
        // 更新起點以支援單指不離手連續滑動轉彎
        _touchStartX = touch.clientX;
        _touchStartY = touch.clientY;
        _swipeTurned = true;
      }
      return;
    }

    if (mode === Config.CONTROL.DPAD && _joystickActive) {
      // 找到對應的觸控點
      let touch = null;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === _joystickTouchId) {
          touch = e.touches[i];
          break;
        }
      }
      if (!touch) return;

      const dx = touch.clientX - _joystickOriginX;
      const dy = touch.clientY - _joystickOriginY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // 限制搖桿球在底盤範圍內
      const maxDist = JOYSTICK_RADIUS - JOYSTICK_KNOB_R * 0.5;
      const clampDist = Math.min(dist, maxDist);
      const angle = Math.atan2(dy, dx);
      const knobX = Math.cos(angle) * clampDist;
      const knobY = Math.sin(angle) * clampDist;

      _joystickKnob.style.left = (JOYSTICK_RADIUS - JOYSTICK_KNOB_R + knobX) + 'px';
      _joystickKnob.style.top = (JOYSTICK_RADIUS - JOYSTICK_KNOB_R + knobY) + 'px';

      // 超過死區才觸發方向
      if (dist > JOYSTICK_DEAD_ZONE) {
        if (Math.abs(dx) > Math.abs(dy)) {
          _onDirection?.(dx > 0 ? 'right' : 'left');
        } else {
          _onDirection?.(dy > 0 ? 'down' : 'up');
        }
      }
    }
  }

  function _handleTouchEnd(e) {
    e.preventDefault();

    if (mode === Config.CONTROL.SWIPE) {
      if (_swipeTurned) {
        _swipeTurned = false;
        return;
      }
      const touch = e.changedTouches[0];
      const dx = touch.clientX - _touchStartX;
      const dy = touch.clientY - _touchStartY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MIN_SWIPE) {
        _onConfirm?.();
        return;
      }
      if (Math.abs(dx) > Math.abs(dy)) {
        _onDirection?.(dx > 0 ? 'right' : 'left');
      } else {
        _onDirection?.(dy > 0 ? 'down' : 'up');
      }
      return;
    }

    // DPAD 模式：檢查是否是搖桿的觸控點鬆開
    if (mode === Config.CONTROL.DPAD && _joystickActive) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === _joystickTouchId) {
          _joystickActive = false;
          _joystickTouchId = null;
          _joystickEl.style.display = 'none';
          break;
        }
      }
    }
  }

  // ── 建立虛擬搖桿 DOM ──
  function _createJoystick() {
    _joystickEl = document.createElement('div');
    _joystickEl.id = 'joystick';
    _joystickEl.style.cssText = `
      position: fixed; display: none; z-index: 200;
      width: ${JOYSTICK_RADIUS * 2}px; height: ${JOYSTICK_RADIUS * 2}px;
      border-radius: 50%;
      background: rgba(46, 204, 113, 0.15);
      border: 2px solid rgba(46, 204, 113, 0.4);
      pointer-events: none;
    `;

    _joystickKnob = document.createElement('div');
    _joystickKnob.style.cssText = `
      position: absolute;
      width: ${JOYSTICK_KNOB_R * 2}px; height: ${JOYSTICK_KNOB_R * 2}px;
      border-radius: 50%;
      background: rgba(46, 204, 113, 0.5);
      border: 2px solid rgba(46, 204, 113, 0.8);
      left: ${JOYSTICK_RADIUS - JOYSTICK_KNOB_R}px;
      top: ${JOYSTICK_RADIUS - JOYSTICK_KNOB_R}px;
    `;

    _joystickEl.appendChild(_joystickKnob);
    document.body.appendChild(_joystickEl);
  }

  function destroy() {
    document.removeEventListener('keydown', _handleKey);
    if (_joystickEl) { _joystickEl.remove(); _joystickEl = null; }
  }

  return { init, destroy, setMode, getMode };
})();
