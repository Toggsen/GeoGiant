// Flag Fusion: small synthesised sound effects (Web Audio, no sound files).
(function (root) {
  const KEY = 'flagfusion.muted';
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage unavailable */ }

  function ac() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  // one note: type, frequency (or [from, to]), start offset, length, volume
  function tone(type, freq, at, len, vol) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + (at || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    if (Array.isArray(freq)) { o.frequency.setValueAtTime(freq[0], t); o.frequency.exponentialRampToValueAtTime(freq[1], t + len); }
    else o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  // a soft breath of noise, used when a new flag unfurls
  function whoosh() {
    const c = ac();
    if (!c) return;
    const len = 0.45, t = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(2400, t + len);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }
  const notes = (seq, type, gap, len, vol) => seq.forEach((f, i) => tone(type, f, i * gap, len, vol));

  const api = {
    select() { tone('sine', 880, 0, 0.06, 0.08); },
    correct() { notes([784, 1047], 'triangle', 0.09, 0.18, 0.16); },
    wrong() { tone('square', [180, 110], 0, 0.28, 0.07); tone('sawtooth', [120, 80], 0.02, 0.26, 0.04); },
    hint() { notes([1319, 1568, 2093], 'sine', 0.06, 0.16, 0.09); },
    solved() { notes([523, 659, 784, 1047], 'triangle', 0.09, 0.24, 0.15); },
    perfect() { notes([523, 659, 784, 1047, 1319], 'triangle', 0.08, 0.28, 0.16); tone('sine', 2093, 0.42, 0.5, 0.06); },
    over() { notes([392, 330, 262, 196], 'triangle', 0.16, 0.34, 0.15); },
    unfurl: whoosh,
    get muted() { return muted; },
    setMuted(v) {
      muted = !!v;
      try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) { /* storage unavailable */ }
      if (!muted) api.select();
    },
  };
  root.FFSound = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
