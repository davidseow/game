// Chiptune sound effects and a looping background tune, made with Web Audio:
// no audio files.
// Phones only allow audio after a user gesture, so input handlers call
// Sound.unlock() first. The on/off choice is saved in localStorage.

const Sound = (() => {
  const KEY = 'pocket-dungeon.sound';
  const SFX_VOLUME = 0.5; // master level for effects
  const MUSIC_VOLUME = SFX_VOLUME * 0.25; // music sits well below the effects
  let ctx = null;
  let sfxGain = null;
  let musicGain = null;
  let noiseBuffer = null;
  let on = loadOn();

  function loadOn() {
    try {
      return localStorage.getItem(KEY) !== 'off';
    } catch {
      return true;
    }
  }

  function unlock() {
    if (!on) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      sfxGain = ctx.createGain();
      sfxGain.gain.value = SFX_VOLUME;
      sfxGain.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = MUSIC_VOLUME;
      musicGain.connect(ctx.destination);
      // One second of white noise, reused for hits and cracks.
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    startMusic();
  }

  // One note: wave type, start and end pitch (Hz), length (s), volume, delay (s).
  function tone(type, from, to, dur, vol, delay = 0, at = null, out = sfxGain) {
    const t = at ?? ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    env.gain.setValueAtTime(vol, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(env).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // A burst of filtered noise: filter type, centre pitch (Hz), length (s), volume.
  function noise(filterType, freq, dur, vol, delay = 0, at = null, out = sfxGain) {
    const t = at ?? ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    src.buffer = noiseBuffer;
    filter.type = filterType;
    filter.frequency.value = freq;
    env.gain.setValueAtTime(vol, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(env).connect(out);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  // Play notes one after another: [pitch, ...] each `step` seconds apart.
  function arp(type, notes, step, vol) {
    notes.forEach((f, i) => tone(type, f, f, step * 1.2, vol, i * step));
  }

  const EFFECTS = {
    step: () => tone('square', 1400, 1100, 0.025, 0.08),
    hit: () => { tone('square', 330, 160, 0.09, 0.45); noise('highpass', 2000, 0.05, 0.3); },
    hurt: () => { tone('sawtooth', 150, 70, 0.18, 0.55); noise('lowpass', 600, 0.12, 0.4); },
    block: () => { tone('square', 1200, 1200, 0.05, 0.3); tone('triangle', 1800, 1800, 0.12, 0.35, 0.02); },
    kill: () => arp('square', [523, 392, 262, 131], 0.055, 0.4),
    stairs: () => arp('triangle', [262, 330, 392, 523, 659], 0.07, 0.6),
    pickup: () => arp('square', [660, 880, 1320], 0.05, 0.35),
    grow: () => arp('square', [523, 659, 784, 1047], 0.06, 0.35),
    drop: () => arp('square', [880, 587], 0.05, 0.25),
    crack: () => noise('bandpass', 900, 0.09, 0.8),
    crumble: () => { noise('lowpass', 500, 0.35, 0.9); tone('triangle', 110, 55, 0.3, 0.4); },
    stun: () => { tone('square', 1568, 1568, 0.06, 0.3); tone('square', 1175, 1175, 0.08, 0.3, 0.07); tone('square', 1568, 1568, 0.1, 0.25, 0.15); },
    crunch: () => { noise('lowpass', 900, 0.15, 0.9); tone('square', 120, 60, 0.12, 0.5); },
    death: () => { tone('sawtooth', 330, 55, 0.9, 0.5); tone('square', 165, 40, 0.9, 0.2, 0.05); },
  };

  // ---- Music: 8 bars of eighth notes in A minor, Am F C G / Am F C E. ----
  const BPM = 120;
  const EIGHTH = 60 / BPM / 2; // seconds
  const _ = null; // rest
  // Lead melody, one note name per eighth. The bar-1 hook comes back in bar 5.
  const LEAD = [
    'A4', 'A4', 'C5', 'E5', _, 'D5', 'C5', 'B4', //  Am  hook
    'C5', _, 'A4', _, 'F4', 'A4', 'C5', _, //        F
    'G4', 'G4', 'C5', 'E5', _, 'D5', 'E5', 'G5', //  C
    'G5', _, 'F5', 'E5', 'D5', _, 'B4', _, //        G
    'A4', 'A4', 'C5', 'E5', _, 'D5', 'C5', 'B4', //  Am  hook again
    'C5', _, 'A4', _, 'F4', 'A4', 'C5', 'D5', //     F
    'E5', _, 'D5', 'C5', 'G4', _, 'C5', 'E5', //     C
    'D5', _, 'B4', _, 'G#4', _, 'E4', _, //          E  (leads back to Am)
  ];
  const BASS_ROOTS = ['A2', 'F2', 'C3', 'G2', 'A2', 'F2', 'C3', 'E2']; // one per bar

  function hz(name) {
    const m = /^([A-G])(#?)(\d)$/.exec(name);
    const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
    const midi = (Number(m[3]) + 1) * 12 + semis;
    return 440 * 2 ** ((midi - 69) / 12);
  }

  let musicTimer = null;
  let nextTime = 0; // when the next eighth note starts (AudioContext time)
  let stepIndex = 0; // 0..63 within the loop

  function scheduleStep(i, t) {
    const lead = LEAD[i];
    if (lead) tone('square', hz(lead), hz(lead), EIGHTH * 0.85, 0.35, 0, t, musicGain);
    // Bass bounces between the root and the octave above, every eighth.
    const root = hz(BASS_ROOTS[Math.floor(i / 8)]);
    const f = i % 2 ? root * 2 : root;
    tone('triangle', f, f, EIGHTH * 0.9, 0.7, 0, t, musicGain);
    // Hi-hat: quiet on the beat, a bit louder off the beat.
    noise('highpass', 7000, 0.03, i % 2 ? 0.25 : 0.12, 0, t, musicGain);
  }

  // Look-ahead scheduler: every 50ms, queue the notes due in the next 0.3s.
  function pump() {
    if (ctx.state !== 'running') return;
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; // fell behind
    while (nextTime < ctx.currentTime + 0.3) {
      scheduleStep(stepIndex, nextTime);
      nextTime += EIGHTH;
      stepIndex = (stepIndex + 1) % LEAD.length;
    }
  }

  function startMusic() {
    if (musicTimer) return;
    nextTime = ctx.currentTime + 0.1;
    musicTimer = setInterval(pump, 50);
  }

  // Silence everything when the app is hidden (home screen, phone locked).
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (on) ctx.resume();
  });

  function play(name) {
    if (!on || !ctx) return; // notes queued while resuming still play
    EFFECTS[name]();
  }

  function toggle() {
    on = !on;
    try {
      localStorage.setItem(KEY, on ? 'on' : 'off');
    } catch {
      // ignore: storage unavailable
    }
    if (on) unlock();
    else if (ctx) ctx.suspend();
    return on;
  }

  return { unlock, play, toggle, isOn: () => on };
})();
