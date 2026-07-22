/* ============ SOUND ENGINE ============
   Everything here is generated with the Web Audio API —
   no audio files needed, so nothing to download and nothing copyrighted. */

let audioCtx = null;
let soundOn = true;
let musicTimer = null;
let musicStep = 0;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', volume = 0.15, delay = 0) {
  if (!soundOn) return;
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = volume;
  osc.connect(gain);
  gain.connect(ctx.destination);
  const start = ctx.currentTime + delay;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.start(start);
  osc.stop(start + duration);
}

/* ---------- SOUND EFFECTS ---------- */
const sfx = {
  click: () => playTone(420, 0.08, 'square', 0.08),
  pop: () => playTone(600, 0.09, 'square', 0.12),
  flip: () => playTone(500, 0.06, 'triangle', 0.08),
  match: () => { playTone(660, 0.1, 'sine', 0.12); playTone(880, 0.12, 'sine', 0.1, 0.08); },
  win: () => { playTone(523, 0.12, 'sine', 0.14); playTone(659, 0.12, 'sine', 0.14, 0.1); playTone(784, 0.18, 'sine', 0.14, 0.2); },
  lose: () => { playTone(300, 0.18, 'sawtooth', 0.1); playTone(220, 0.22, 'sawtooth', 0.1, 0.15); },
  draw: () => playTone(400, 0.2, 'triangle', 0.1),
  eat: () => playTone(700, 0.08, 'square', 0.1),
  crash: () => { playTone(200, 0.2, 'sawtooth', 0.12); playTone(140, 0.25, 'sawtooth', 0.1, 0.12); },
  start: () => playTone(440, 0.1, 'triangle', 0.1),
};

/* ---------- BACKGROUND MUSIC ---------- */
/* Several short bright, bouncy phrases. Instead of playing in the same fixed
   order every time, a random phrase is picked each time the last one finishes —
   so it doesn't feel like the same loop repeating. */
const MUSIC_PHRASES = [
  [659, 784, 988, 784, 659, 784, 988, 1175],
  [1319, 1175, 988, 1175, 1319, 1568, 1319, 1175],
  [988, 1175, 1319, 1175, 988, 784, 988, 1175],
  [1319, 1319, 1175, 988, 784, 988, 1175, 1319],
  [784, 988, 1175, 1319, 1175, 988, 784, 659],
  [1175, 1319, 1568, 1319, 1175, 988, 1175, 1319],
];

let currentPhrase = [];
let phraseNoteIndex = 0;

function pickNewPhrase(avoidLast) {
  let choice;
  do {
    choice = MUSIC_PHRASES[Math.floor(Math.random() * MUSIC_PHRASES.length)];
  } while (MUSIC_PHRASES.length > 1 && choice === avoidLast);
  return choice;
}

function musicStepFn() {
  if (!soundOn) return;
  if (phraseNoteIndex >= currentPhrase.length) {
    currentPhrase = pickNewPhrase(currentPhrase);
    phraseNoteIndex = 0;
  }
  const note = currentPhrase[phraseNoteIndex];
  const isLastNote = phraseNoteIndex === currentPhrase.length - 1;
  const dur = isLastNote ? 0.24 : 0.13;
  playTone(note, dur * 1.4, 'triangle', 0.05);
  phraseNoteIndex++;
  musicTimer = setTimeout(musicStepFn, dur * 1000);
}

function startMusic() {
  if (musicTimer) return;
  currentPhrase = [];
  phraseNoteIndex = 0;
  musicStepFn();
}

function stopMusic() {
  clearTimeout(musicTimer);
  musicTimer = null;
}

/* ---------- MUTE TOGGLE ---------- */
const muteBtn = document.getElementById('muteBtn');
muteBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  muteBtn.textContent = soundOn ? '🔊' : '🔇';
  if (soundOn) {
    getAudioCtx().resume();
    startMusic();
  } else {
    stopMusic();
  }
});

/* Start music on the very first click/tap anywhere (browsers block audio until a user interacts) */
document.addEventListener('click', function initAudioOnce() {
  getAudioCtx().resume();
  startMusic();
  document.removeEventListener('click', initAudioOnce);
}, { once: true });
