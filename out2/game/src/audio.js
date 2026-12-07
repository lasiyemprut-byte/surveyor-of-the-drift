// Surveyor of the Drift — procedural WebAudio bleeps. No audio files:
// every sound is synthesized, so the game stays offline and self-contained.

let actx = null;
let muted = false;

function audio() {
  if (!actx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      actx = new AC();
    } catch {
      return null;
    }
  }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}

function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

var sfx = {
  scan() { tone(880, 0.35, 'sine', 0.12); tone(1320, 0.3, 'sine', 0.08, 0.08); },
  harvest() { tone(523, 0.15, 'triangle', 0.14); tone(784, 0.2, 'triangle', 0.14, 0.1); },
  dock() { tone(392, 0.2, 'sine', 0.12); tone(523, 0.25, 'sine', 0.12, 0.12); },
  warn() { tone(220, 0.25, 'square', 0.06); },
  launch() { tone(330, 0.3, 'sawtooth', 0.06); tone(494, 0.35, 'sawtooth', 0.06, 0.12); },
};

function toggleMute() {
  muted = !muted;
  return muted;
}
