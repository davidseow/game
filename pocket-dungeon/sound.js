// Chiptune sound effects made with Web Audio: no audio files.
// Phones only allow audio after a user gesture, so input handlers call
// Sound.unlock() first. The on/off choice is saved in localStorage.

const Sound = (() => {
  const KEY = 'pocket-dungeon.sound';
  const SFX_VOLUME = 0.5; // master level for effects (music will sit well below)
  let ctx = null;
  let sfxGain = null;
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
      // One second of white noise, reused for hits and cracks.
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  // One note: wave type, start and end pitch (Hz), length (s), volume, delay (s).
  function tone(type, from, to, dur, vol, delay = 0) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    env.gain.setValueAtTime(vol, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(env).connect(sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // A burst of filtered noise: filter type, centre pitch (Hz), length (s), volume.
  function noise(filterType, freq, dur, vol, delay = 0) {
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    src.buffer = noiseBuffer;
    filter.type = filterType;
    filter.frequency.value = freq;
    env.gain.setValueAtTime(vol, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(env).connect(sfxGain);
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
    death: () => { tone('sawtooth', 330, 55, 0.9, 0.5); tone('square', 165, 40, 0.9, 0.2, 0.05); },
  };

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
