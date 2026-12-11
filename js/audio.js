/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   audio.js — 音效系統（AI 生成音檔 + Web Audio 合成 + TTS）
   ════════════════════════════════════════════ */

const Audio = (() => {
  let ctx = null;
  let _muted = false;
  let _sfxVolume = 0.8;
  let _bgmVolume = 0.25;

  // 預載的音檔 buffer
  let _buffers = {};
  let _bgmAudioEl = null;
  let _bgmPlaying = false;

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function toggleMute() {
    _muted = !_muted;
    if (_bgmAudioEl) _bgmAudioEl.volume = _muted ? 0 : _bgmVolume;
    if (_muted && window.speechSynthesis) window.speechSynthesis.cancel();
    return _muted;
  }
  function setMuted(m) {
    _muted = !!m;
    if (_bgmAudioEl) _bgmAudioEl.volume = _muted ? 0 : _bgmVolume;
    if (_muted && window.speechSynthesis) window.speechSynthesis.cancel();
    return _muted;
  }
  function isMuted() { return _muted; }
  function setSfxVolume(v) { _sfxVolume = v; }
  function setBgmVolume(v) {
    _bgmVolume = v;
    if (_bgmAudioEl) _bgmAudioEl.volume = _muted ? 0 : v;
  }

  // ── 預載音檔 ──
  function preload() {
    // BGM 先建立（不依賴 AudioContext）
    _bgmAudioEl = document.createElement('audio');
    _bgmAudioEl.src = 'assets/audio/bgm.wav';
    _bgmAudioEl.loop = true;
    _bgmAudioEl.volume = _bgmVolume;
    _bgmAudioEl.preload = 'auto';

    // 音效延遲載入（需要使用者互動後 AudioContext 才能用）
    const loadBuffers = async () => {
      const files = {
        correct: 'assets/audio/correct.wav',
        wrong: 'assets/audio/wrong.wav',
        wordComplete: 'assets/audio/word_complete.wav',
        combo: 'assets/audio/combo.wav',
        levelClear: 'assets/audio/level_clear.wav',
        gameOver: 'assets/audio/game_over.wav',
      };
      try {
        const c = getCtx();
        for (const [key, url] of Object.entries(files)) {
          try {
            const resp = await fetch(url);
            const buf = await resp.arrayBuffer();
            _buffers[key] = await c.decodeAudioData(buf);
          } catch (e) {}
        }
      } catch (e) {}
    };
    // 第一次使用者互動時載入
    const onFirstInteraction = () => {
      loadBuffers();
      document.removeEventListener('click', onFirstInteraction);
      document.removeEventListener('touchstart', onFirstInteraction);
    };
    document.addEventListener('click', onFirstInteraction);
    document.addEventListener('touchstart', onFirstInteraction);
  }

  // 播放預載音檔
  function _playBuffer(key, volume = 1) {
    if (_muted) return;
    const buf = _buffers[key];
    if (!buf) { _playSynthFallback(key); return; }
    const c = getCtx();
    const source = c.createBufferSource();
    const gain = c.createGain();
    source.buffer = buf;
    gain.gain.value = _sfxVolume * volume;
    source.connect(gain);
    gain.connect(c.destination);
    source.start();
  }

  // 合成音效 fallback（音檔未載入時使用）
  function _playSynthFallback(key) {
    if (_muted) return;
    const c = getCtx();
    const t = c.currentTime;
    const vol = _sfxVolume;

    if (key === 'correct') {
      const osc = c.createOscillator(); const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(1320, t + 0.08);
      g.gain.setValueAtTime(0.3 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(g); g.connect(c.destination);
      osc.start(t); osc.stop(t + 0.22);
    } else if (key === 'wrong') {
      const osc = c.createOscillator(); const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(330, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.15);
      g.gain.setValueAtTime(0.2 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g); g.connect(c.destination);
      osc.start(t); osc.stop(t + 0.28);
    } else if (key === 'wordComplete') {
      [523, 659, 784, 1047].forEach((freq, i) => {
        const osc = c.createOscillator(); const g = c.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        const st = t + i * 0.1;
        g.gain.setValueAtTime(0.3 * vol, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.35);
        osc.connect(g); g.connect(c.destination);
        osc.start(st); osc.stop(st + 0.4);
      });
    } else if (key === 'levelClear') {
      [261.6, 329.6, 392, 523.3, 659.3, 784].forEach((freq, i) => {
        const osc = c.createOscillator(); const g = c.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        const st = t + i * 0.12;
        g.gain.setValueAtTime(0.3 * vol, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.3);
        osc.connect(g); g.connect(c.destination);
        osc.start(st); osc.stop(st + 0.35);
      });
    } else if (key === 'gameOver') {
      [392, 330, 262, 196].forEach((freq, i) => {
        const osc = c.createOscillator(); const g = c.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        const st = t + i * 0.24;
        g.gain.setValueAtTime(0.25 * vol, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.5);
        osc.connect(g); g.connect(c.destination);
        osc.start(st); osc.stop(st + 0.55);
      });
    }
  }

  // ── 公開音效介面 ──
  function playCorrect() { _playBuffer('correct'); }
  function playWrong() { _playBuffer('wrong'); }
  function playWordComplete() { _playBuffer('wordComplete'); }
  function playComboUp() { _playBuffer('combo'); }
  function playLevelClear() { _playBuffer('levelClear'); }
  function playGameOver() { _playBuffer('gameOver'); }

  // 撞牆（保持合成音，比較有衝擊感）
  function playCollision() {
    if (_muted) return;
    const c = getCtx(); const t = c.currentTime;
    const osc = c.createOscillator(); const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.12);
    g.gain.setValueAtTime(0.35 * _sfxVolume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + 0.2);

    const buf = c.createBuffer(1, c.sampleRate * 0.06, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const ns = c.createBufferSource(); ns.buffer = buf;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.2 * _sfxVolume, t);
    ns.connect(ng); ng.connect(c.destination);
    ns.start(t);
  }

  // UI 點擊
  function playClick() {
    if (_muted) return;
    const c = getCtx(); const t = c.currentTime;
    const osc = c.createOscillator(); const g = c.createGain();
    osc.type = 'sine'; osc.frequency.value = 900;
    g.gain.setValueAtTime(0.08 * _sfxVolume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + 0.06);
  }

  // ── BGM ──
  function playBgm() {
    if (_bgmPlaying || !_bgmAudioEl) return;
    _bgmPlaying = true;
    _bgmAudioEl.volume = _muted ? 0 : _bgmVolume;
    _bgmAudioEl.currentTime = 0;
    // iOS Safari 需要用戶互動後才能播放
    const c = getCtx();
    const tryPlay = () => _bgmAudioEl.play().catch(() => {});
    if (c && c.state === 'suspended') c.resume().then(tryPlay);
    else tryPlay();
  }

  function stopBgm() {
    _bgmPlaying = false;
    if (_bgmAudioEl) { _bgmAudioEl.pause(); _bgmAudioEl.currentTime = 0; }
  }

  function pauseBgm() {
    if (_bgmAudioEl && !_bgmAudioEl.paused) _bgmAudioEl.pause();
  }

  function resumeBgm() {
    if (_muted || !_bgmPlaying || !_bgmAudioEl) return;
    _bgmAudioEl.play().catch(() => {});
  }

  // TTS 時降低 BGM 音量
  function _duckBgm() {
    if (_bgmAudioEl && !_bgmAudioEl.paused) _bgmAudioEl.volume = 0.03;
  }
  function _unduckBgm() {
    if (_muted) return;
    if (_bgmAudioEl && !_bgmAudioEl.paused) _bgmAudioEl.volume = _bgmVolume;
  }

  // ── TTS 語音 ──
  let _cachedEnVoice = undefined;
  let _cachedZhVoice = undefined;

  function _findBestEnVoice(voices) {
    const en = voices.filter(v => v.lang.startsWith('en'));
    // 優先選本機離線語音（延遲最低、拼讀每個字母不會卡頓）
    const localEnhanced = en.find(v =>
      v.localService !== false &&
      /natural|enhanced|premium/i.test(v.name) &&
      (v.lang === 'en-US' || v.lang === 'en-GB')
    );
    if (localEnhanced) return localEnhanced;
    const priority = [
      'Samantha', 'Alex', 'Ava', 'Nora', 'Nicky', 'Aaron',
      'Google US English',
      'Microsoft Zira Desktop - English (United States)',
      'Microsoft David Desktop - English (United States)',
    ];
    for (const name of priority) {
      const v = en.find(v => v.name === name);
      if (v) return v;
    }
    return en.find(v => v.localService !== false && v.lang === 'en-US') || en.find(v => v.lang === 'en-US') || en[0] || null;
  }

  function _findBestZhVoice(voices) {
    const zhTw = voices.filter(v => v.lang === 'zh-TW' || v.lang === 'zh_TW');
    const pool = zhTw.length ? zhTw : voices.filter(v => v.lang.startsWith('zh'));
    const enhanced = pool.find(v => /natural|enhanced|premium|online|google|meijia|hsiaochen|yating/i.test(v.name));
    return enhanced || pool[0] || null;
  }

  function initVoices() {
    if (!('speechSynthesis' in window)) return;
    const load = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      _cachedEnVoice = _findBestEnVoice(voices);
      _cachedZhVoice = _findBestZhVoice(voices);
    };
    window.speechSynthesis.onvoiceschanged = load;
    load();
  }

  function _safeSpeak(utterances) {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (synth.paused) synth.resume();
    const wasBusy = synth.speaking || synth.pending;
    if (wasBusy) synth.cancel();
    const run = () => {
      if (synth.paused) synth.resume();
      utterances.forEach(u => synth.speak(u));
    };
    // Chromium / macOS 在 cancel() 後同一個 tick 呼叫 speak() 常會被靜默吞掉，延遲 35ms 可穩定發音
    if (wasBusy) setTimeout(run, 35);
    else run();
  }

  // 念英文
  function speak(word) {
    if (_muted || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.85;
    u.pitch = 1.0;
    u.volume = 1.0;
    if (_cachedEnVoice) u.voice = _cachedEnVoice;
    _duckBgm();
    let done = false;
    const finish = () => { if (!done) { done = true; _unduckBgm(); } };
    u.onend = finish;
    u.onerror = finish;
    _safeSpeak([u]);
    setTimeout(finish, Math.max(1500, word.length * 200));
  }

  // 念中文
  function speakChinese(text) {
    if (_muted || !text || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-TW';
    u.rate = 0.9;
    u.volume = 1.0;
    if (_cachedZhVoice) u.voice = _cachedZhVoice;
    _duckBgm();
    let done = false;
    const finish = () => { if (!done) { done = true; _unduckBgm(); } };
    u.onend = finish;
    u.onerror = finish;
    _safeSpeak([u]);
    setTimeout(finish, Math.max(1500, text.length * 300));
  }

  // 念英文 + 中文（英文唸完後接中文）
  function speakWithChinese(word, translation) {
    if (_muted || !('speechSynthesis' in window)) return;
    _duckBgm();

    // 英文
    const enU = new SpeechSynthesisUtterance(word);
    enU.lang = 'en-US';
    enU.rate = 0.85;
    enU.volume = 1.0;
    if (_cachedEnVoice) enU.voice = _cachedEnVoice;

    // 中文（英文唸完後排隊播放）
    const zhU = new SpeechSynthesisUtterance(translation);
    zhU.lang = 'zh-TW';
    zhU.rate = 0.9;
    zhU.volume = 1.0;
    if (_cachedZhVoice) zhU.voice = _cachedZhVoice;

    let done = false;
    const finish = () => { if (!done) { done = true; _unduckBgm(); } };
    zhU.onend = finish;
    zhU.onerror = finish;

    _safeSpeak([enU, zhU]);
    setTimeout(finish, Math.max(3000, (word.length + translation.length) * 300));
  }

  return {
    preload,
    playCorrect, playWrong, playCollision, playWordComplete,
    playComboUp, playLevelClear, playGameOver, playClick,
    playBgm, stopBgm, pauseBgm, resumeBgm,
    initVoices, speak, speakChinese, speakWithChinese,
    toggleMute, setMuted, isMuted, setSfxVolume, setBgmVolume,
    getCtx,
  };
})();
