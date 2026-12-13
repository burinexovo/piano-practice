const $ = (id) => document.getElementById(id);
let mode = 'scales',
  direction = 'up',
  step = -1,
  timer = null,
  audio = null,
  masterGain = null;
let soundEpoch = 0,
  playbackEpoch = 0;
let soundEnabled = true;
try {
  soundEnabled = localStorage.getItem('piano-practice-sound') !== 'off';
} catch (e) {}
function updateSoundControl() {
  const b = $('global-sound');
  b.innerHTML =
    '<svg class="icon" aria-hidden="true"><use href="#i-' +
    (soundEnabled ? 'volume-2' : 'volume-x') +
    '"/></svg>';
  b.setAttribute('aria-pressed', String(soundEnabled));
  b.setAttribute('aria-label', soundEnabled ? '全站聲音已開啟，點擊關閉' : '全站聲音已關閉，點擊開啟');
}
$('global-sound').onclick = () => {
  soundEnabled = !soundEnabled;
  soundEpoch++;
  if (masterGain) {
    const t = audio.currentTime;
    masterGain.gain.cancelScheduledValues(t);
    masterGain.gain.setTargetAtTime(soundEnabled ? 1 : 0, t, 0.01);
  }
  try {
    localStorage.setItem('piano-practice-sound', soundEnabled ? 'on' : 'off');
  } catch (e) {}
  updateSoundControl();
};
updateSoundControl();
const pianoBuffers = new Map(),
  pianoVoices = new Set();
function cancelPianoPlayback() {
  playbackEpoch++;
  for (const source of pianoVoices) {
    try {
      source.stop();
    } catch (error) {}
  }
  pianoVoices.clear();
}
function ensurePianoAudio() {
  if (audio) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) throw new Error('此瀏覽器不支援音訊播放');
  audio = new Audio();
  masterGain = audio.createGain();
  masterGain.gain.value = soundEnabled ? 1 : 0;
  masterGain.connect(audio.destination);
}
const pianoReady = (async () => {
  try {
    ensurePianoAudio();
    const samples = JSON.parse($('piano-samples').textContent);
    await Promise.all(
      Object.entries(samples).map(async ([m, encoded]) => {
        const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
        pianoBuffers.set(+m, await audio.decodeAudioData(bytes.buffer));
      }),
    );
    $('piano-audio-status').textContent = '';
    $('piano-audio-status').hidden = true;
    return true;
  } catch (error) {
    $('piano-audio-status').textContent = '鋼琴音色載入失敗，請重新整理重試';
    console.error('Piano sample loading:', error);
    return false;
  }
})();
async function tone(m, scheduledTime) {
  if (!soundEnabled) return;
  const epoch = soundEpoch,
    playbackToken = playbackEpoch;
  let resumed;
  try {
    ensurePianoAudio();
    resumed = audio.resume();
  } catch (error) {
    return;
  }
  const ready = await pianoReady;
  try {
    await resumed;
  } catch (error) {
    return;
  }
  if (!ready || !soundEnabled || epoch !== soundEpoch || playbackToken !== playbackEpoch) return;
  const root = [...pianoBuffers.keys()].reduce((best, key) =>
    Math.abs(key - m) < Math.abs(best - m) ? key : best,
  );
  const source = audio.createBufferSource(),
    gain = audio.createGain(),
    t = Math.max(audio.currentTime, scheduledTime || 0);
  source.buffer = pianoBuffers.get(root);
  source.playbackRate.value = Math.pow(2, (m - root) / 12);
  const duration = Math.min(2.8, source.buffer.duration / source.playbackRate.value);
  gain.gain.setValueAtTime(0.55, t);
  gain.gain.setValueAtTime(0.55, t + Math.max(0, duration - 0.65));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  source.connect(gain);
  gain.connect(masterGain);
  if (pianoVoices.size >= 32) {
    const oldest = pianoVoices.values().next().value;
    oldest.stop();
    pianoVoices.delete(oldest);
  }
  pianoVoices.add(source);
  source.onended = () => {
    pianoVoices.delete(source);
    source.disconnect();
    gain.disconnect();
  };
  source.start(t);
  source.stop(t + duration);
}
