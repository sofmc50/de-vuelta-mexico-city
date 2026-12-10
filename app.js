import { scenes } from './scenes.js?v=fragments-1';
import { fetchCityWeather } from './weather.js?v=fragments-1';

const $ = id => document.getElementById(id);
const audio = $('soundscape');
const video = $('scene-video');
const wheel = $('memory-wheel');
const stage = $('memory-stage');
const root = document.documentElement;
$('load-note').hidden = true;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const state = { index: -1, revealed: false, visited: new Set(), following: false,
  still: motionQuery.matches, videoPaused: false, holding: false, weather: null };
let analyser, audioContext, frequency, wave, frameId, holdFrame, holdStart;
let audioRequest = 0, visualEnergy = 0, messageTimer, transitionTimer;
let previousFocus = null, photoFlipped = false;
const context = $('atmosphere').getContext('2d');
const particles = Array.from({length: 25}, (_, i) => ({
  x: (i * .6180339) % 1, y: (i * .381966) % 1,
  size: 1 + i % 3, speed: .4 + (i % 5) * .13
}));

// These buttons are an accessible alternative to dragging the flower.
scenes.forEach((scene, index) => {
  const angle = index * Math.PI / 3 - Math.PI / 2;
  const button = document.createElement('button');
  button.className = 'token';
  button.dataset.index = index;
  button.style.left = `${50 + Math.cos(angle) * 40}%`;
  button.style.top = `${50 + Math.sin(angle) * 40}%`;
  button.setAttribute('aria-label', `${scene.word}: ${scene.caption}`);
  button.setAttribute('aria-pressed', 'false');
  const image = document.createElement('img');
  image.src = `assets/${scene.video}.jpg`; image.alt = ''; image.draggable = false;
  const frame = document.createElement('span'); frame.className = 'token-image'; frame.append(image);
  const word = document.createElement('span'); word.className = 'token-word'; word.textContent = scene.word;
  button.append(frame, word);
  button.addEventListener('click', () => setScene(index));
  $('memory-tokens').append(button);
  $('memory-progress').append(document.createElement('span'));
});
const tokens = [...document.querySelectorAll('.token')];

function announce(message) {
  clearTimeout(messageTimer); $('status-message').textContent = message;
  messageTimer = setTimeout(() => { $('status-message').textContent = ''; }, 5000);
}
function timeLabel(seconds) { return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`; }
function setFollowing(value) {
  state.following = value;
  $('journey-button').setAttribute('aria-pressed', String(value));
  $('journey-button').innerHTML = value
    ? '<span aria-hidden="true">◷</span> Pause the journey <small>Wander freely at any time</small>'
    : '<span aria-hidden="true">◷</span> Let the sound lead <small>65 seconds</small>';
}
function updateProgress() {
  [...$('memory-progress').children].forEach((dot, index) => dot.classList.toggle('found', state.visited.has(index)));
  $('progress-label').textContent = state.visited.size === 6 ? 'All 6 fragments found. Make your own way back.' : `${state.visited.size} of 6 fragments found`;
}
function setBead(index) {
  const angle = index * Math.PI / 3 - Math.PI / 2 + .36;
  $('wander-bead').style.left = `${50 + Math.cos(angle) * 49}%`;
  $('wander-bead').style.top = `${50 + Math.sin(angle) * 49}%`;
}
function safeSeek(time) {
  if (audio.readyState > 0) { audio.currentTime = time; }
  else audio.addEventListener('loadedmetadata', () => { audio.currentTime = scenes[state.index].start; }, {once:true});
}
async function syncVideo() {
  const allowed = !state.still && !state.videoPaused && !state.revealed && !document.hidden;
  $('video-button').hidden = state.revealed;
  $('video-button').textContent = allowed ? 'Pause video' : 'Play video';
  $('video-button').setAttribute('aria-pressed', String(allowed));
  if (allowed) {
    try { await video.play(); } catch { /* A still poster remains if the browser blocks motion. */ }
  } else video.pause();
}

// Every navigation mechanism ends here: the scene is the single source of truth.
function setScene(index, {fromSound = false, initial = false} = {}) {
  index = (index + scenes.length) % scenes.length;
  if (!fromSound) setFollowing(false);
  if (state.index === index) return;
  cancelHold();
  state.index = index;
  state.visited.add(index);
  photoFlipped = false;
  const scene = scenes[index];
  setRevealed(false);
  root.style.setProperty('--accent', scene.color);
  root.style.setProperty('--glow', scene.glow);
  $('scene-title').innerHTML = scene.title; // Only trusted text from our local scene data.
  $('scene-intro').textContent = scene.intro;
  $('scene-spanish').textContent = scene.spanish;
  $('scene-count').textContent = `${index + 1} / ${scenes.length}`;
  $('scene-caption').textContent = scene.caption;
  $('scene-hint').textContent = scene.hint;
  $('stage-word').textContent = scene.word;
  $('stage-mode').textContent = 'A fragment of home';
  $('reveal-title').textContent = scene.reveal;
  $('reveal-note').textContent = scene.note;
  $('extra-photo').hidden = !scene.extra;
  $('extra-photo').textContent = 'Turn the photograph';
  $('memory-photo').src = `assets/${scene.image}.jpg`;
  $('memory-photo').alt = scene.note;
  video.pause();
  video.poster = `assets/${scene.video}.jpg`;
  video.src = `assets/${scene.video}.mp4`;
  video.setAttribute('aria-label', scene.caption);
  video.load();
  tokens.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
    button.classList.toggle('visited', state.visited.has(i));
  });
  setBead(index);
  updateProgress();
  if (!fromSound) safeSeek(scene.start);
  syncVideo();
  history.replaceState(null, '', `#${scene.id}`);
  if (!initial) $('scene-announcement').textContent = `${scene.word}. ${scene.caption}`;
  $('experience').classList.remove('changing');
  void $('experience').offsetWidth;
  $('experience').classList.add('changing');
  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(() => $('experience').classList.remove('changing'), 680);
}

// Holding and the one-tap control reveal exactly the same content.
function setRevealed(value) {
  if (value) setFollowing(false);
  state.revealed = value;
  $('memory-photo').setAttribute('aria-hidden', String(!value));
  video.setAttribute('aria-hidden', String(value));
  if (value && state.index >= 0) $('scene-announcement').textContent = scenes[state.index].note;
  root.style.setProperty('--hold', value ? 1 : 0);
  $('memory-copy').hidden = !value;
  $('reveal-button').setAttribute('aria-pressed', String(value));
  $('reveal-button').textContent = value ? 'Return to the moment' : 'Or tap to reveal';
  $('hold-label').textContent = value ? 'Memory held open' : 'Hold to remember';
  $('stage-mode').textContent = value ? 'A memory within a memory' : 'A fragment of home';
  if (state.index >= 0) syncVideo();
}
function cancelHold() {
  state.holding = false; cancelAnimationFrame(holdFrame);
  root.style.setProperty('--hold', state.revealed ? 1 : 0);
}
function startHold() {
  if (state.revealed) return;
  setFollowing(false);
  state.holding = true; holdStart = performance.now();
  const tick = now => {
    if (!state.holding) return;
    const amount = Math.min(1, (now - holdStart) / 850);
    root.style.setProperty('--hold', amount.toFixed(3));
    if (amount >= 1) {
      state.holding = false; setRevealed(true);
    } else holdFrame = requestAnimationFrame(tick);
  };
  holdFrame = requestAnimationFrame(tick);
}
$('hold-button').addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  event.preventDefault(); $('hold-button').setPointerCapture(event.pointerId); startHold();
});
['pointerup','pointercancel','lostpointercapture','blur'].forEach(type => $('hold-button').addEventListener(type, cancelHold));
$('hold-button').addEventListener('keydown', event => { if ([' ', 'Enter'].includes(event.key)) { event.preventDefault(); if (!event.repeat) startHold(); } });
$('hold-button').addEventListener('keyup', event => { if ([' ', 'Enter'].includes(event.key)) { event.preventDefault(); cancelHold(); } });
$('reveal-button').addEventListener('click', () => { cancelHold(); setRevealed(!state.revealed); });
$('extra-photo').addEventListener('click', () => {
  photoFlipped = !photoFlipped;
  const scene = scenes[state.index];
  $('memory-photo').src = `assets/${photoFlipped ? scene.extra : scene.image}.jpg`;
  $('memory-photo').alt = photoFlipped ? 'Tacos and a shared table from the trip home.' : scene.note;
  $('extra-photo').textContent = photoFlipped ? 'Turn it back' : 'Turn the photograph';
});

// Convert pointer angle to one of six evenly spaced memory positions.
let dragging = false;
function wander(event) {
  const bounds = wheel.getBoundingClientRect();
  const x = event.clientX - (bounds.left + bounds.width / 2);
  const y = event.clientY - (bounds.top + bounds.height / 2);
  if (Math.hypot(x,y) < bounds.width * .17) return;
  const angle = (Math.atan2(y,x) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
  setScene(Math.round(angle / (Math.PI / 3)) % 6);
}
$('wander-bead').addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  event.preventDefault(); dragging = true;
  $('wander-bead').setPointerCapture(event.pointerId); wander(event);
});
$('wander-bead').addEventListener('pointermove', event => { if (dragging) wander(event); });
['pointerup','pointercancel','lostpointercapture'].forEach(type => $('wander-bead').addEventListener(type, () => { dragging = false; }));
wheel.addEventListener('keydown', event => {
  if (['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(event.key)) {
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 5 : state.index + (['ArrowRight','ArrowDown'].includes(event.key) ? 1 : -1);
    setScene(next);
    if (event.target.classList.contains('token')) tokens[state.index].focus();
  }
});
wheel.addEventListener('pointermove', event => {
  if (state.still || event.pointerType === 'touch') return;
  const rect = wheel.getBoundingClientRect();
  wheel.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width * 2 - 1).toFixed(2));
  wheel.style.setProperty('--my', ((event.clientY - rect.top) / rect.height * 2 - 1).toFixed(2));
});
wheel.addEventListener('pointerleave', () => { wheel.style.setProperty('--mx', 0); wheel.style.setProperty('--my', 0); });

async function enableAudio() {
  const request = ++audioRequest;
  try {
    const AudioClass = window.AudioContext || window.webkitAudioContext;
    if (AudioClass && !audioContext) {
      audioContext = new AudioClass(); analyser = audioContext.createAnalyser();
      analyser.fftSize = 256; analyser.smoothingTimeConstant = .8;
      const source = audioContext.createMediaElementSource(audio);
      source.connect(analyser); analyser.connect(audioContext.destination);
      frequency = new Uint8Array(analyser.frequencyBinCount);
      wave = new Uint8Array(analyser.fftSize);
    }
    if (audioContext?.state === 'suspended') await audioContext.resume();
    if (request !== audioRequest) return;
    await audio.play();
  } catch {
    setFollowing(false); announce('Sound could not start. Tap Sound to try again. Every memory is still available.');
  }
}
function refreshAudioUI() {
  const active = !audio.paused;
  $('sound-button').setAttribute('aria-pressed', String(active));
  $('sound-label').textContent = active ? 'Sound on' : 'Sound off';
  $('playback-tools').hidden = !active;
}
audio.volume = .7;
['play','pause'].forEach(type => audio.addEventListener(type, refreshAudioUI));
$('sound-button').addEventListener('click', () => {
  if (audio.paused) enableAudio();
  else { ++audioRequest; audio.pause(); setFollowing(false); }
});
$('volume').addEventListener('input', event => { audio.volume = Number(event.target.value); });
$('journey-button').addEventListener('click', () => {
  if (state.following) { ++audioRequest; audio.pause(); setFollowing(false); return; }
  setScene(0); safeSeek(0); setFollowing(true); enableAudio();
});
audio.addEventListener('timeupdate', () => {
  $('audio-time').textContent = `${timeLabel(audio.currentTime)} / 1:05`;
  if (state.following) {
    const index = scenes.findIndex(scene => audio.currentTime >= scene.start && audio.currentTime < scene.end);
    if (index >= 0 && index !== state.index) setScene(index, {fromSound:true});
  } else if (!audio.paused && audio.currentTime >= scenes[state.index].end - .04) {
    safeSeek(scenes[state.index].start);
  }
});
audio.addEventListener('ended', () => {
  if (state.following) { setFollowing(false); announce('Six fragments, one way home. You can return to any memory.'); }
  else { safeSeek(scenes[state.index].start); enableAudio(); }
});
audio.addEventListener('error', () => { setFollowing(false); announce('The recording could not load. You can still explore the images.'); });
video.addEventListener('error', () => { announce('This video could not load. Its still image and memory are still available.'); });
$('video-button').addEventListener('click', () => {
  if (state.still) { announce('Turn Stillness off to play video.'); return; }
  state.videoPaused = !state.videoPaused; syncVideo();
});
function setStill(value) {
  state.still = value; document.body.classList.toggle('still', value);
  $('motion-button').setAttribute('aria-pressed', String(value));
  $('motion-button').textContent = value ? 'Stillness on' : 'Stillness';
  syncVideo(); startAnimation();
}
$('motion-button').addEventListener('click', () => setStill(!state.still));
motionQuery.addEventListener('change', event => setStill(event.matches));

// One animation loop: measured audio energy and a restrained weather atmosphere.
function resizeCanvas() {
  if (!context) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  $('atmosphere').width = innerWidth * ratio; $('atmosphere').height = innerHeight * ratio;
  context.setTransform(ratio,0,0,ratio,0,0);
}
function render(now) {
  if (!context) return;
  context.clearRect(0,0,innerWidth,innerHeight);
  let energy = 0;
  if (analyser && !audio.paused && !state.still) {
    analyser.getByteTimeDomainData(wave);
    let sum = 0; for (const value of wave) sum += ((value - 128) / 128) ** 2;
    energy = Math.min(1, Math.sqrt(sum / wave.length) * 5);
  }
  visualEnergy = visualEnergy * .8 + energy * .2;
  root.style.setProperty('--energy', state.still ? 0 : visualEnergy.toFixed(3));
  const weather = state.weather;
  const wind = weather ? Math.min(weather.wind, 35) / 35 : .2;
  const seconds = state.still ? 0 : now / 1000;
  context.fillStyle = scenes[Math.max(0,state.index)].color;
  context.strokeStyle = scenes[Math.max(0,state.index)].color;
  particles.forEach(p => {
    const x = ((p.x + seconds * .002 * (1 + wind) * p.speed) % 1) * innerWidth;
    const y = ((p.y + seconds * (weather?.mood === 'rain' ? .035 : .002) * p.speed) % 1) * innerHeight;
    context.globalAlpha = weather?.mood === 'cloud' ? .09 : .17;
    if (weather?.mood === 'rain') { context.beginPath(); context.moveTo(x,y); context.lineTo(x + 3 + wind * 6, y + 9); context.stroke(); }
    else { context.beginPath(); context.ellipse(x,y,p.size,p.size * .55,.7,0,Math.PI*2); context.fill(); }
  });
  if (!state.still && !document.hidden) frameId = requestAnimationFrame(render);
}
function startAnimation() { cancelAnimationFrame(frameId); render(performance.now()); }
window.addEventListener('resize', () => { resizeCanvas(); if (state.still) startAnimation(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(frameId); cancelHold(); video.pause(); }
  else { startAnimation(); syncVideo(); }
});

function showDialog(id) { previousFocus = document.activeElement; $(id).showModal(); }
$('about-button').addEventListener('click', () => showDialog('about-dialog'));
$('weather-button').addEventListener('click', () => showDialog('weather-dialog'));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => previousFocus?.focus());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
});
async function loadWeather() {
  $('weather-retry').disabled = true;
  $('weather-summary').textContent = 'Connecting to the city…';
  try {
    const weather = await fetchCityWeather(); state.weather = weather;
    $('weather-summary').textContent = `${Math.round(weather.temperature)}°C · ${weather.condition}`;
    const when = new Intl.DateTimeFormat('en',{timeZone:'America/Mexico_City',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(weather.observedAt));
    $('weather-details').textContent = `${Math.round(weather.temperature)}°C · ${weather.condition}. Wind ${Math.round(weather.wind)} km/h. Modelled conditions for ${when}, Mexico City time. ${weather.mood === 'rain' ? 'Rain draws fine lines around the memory.' : weather.mood === 'cloud' ? 'Cloud cover softens the drifting petals.' : 'Clear skies bring a warmer field of drifting petals.'}`;
    document.body.dataset.weather = weather.mood;
    if (state.still) startAnimation();
  } catch {
    state.weather = null;
    delete document.body.dataset.weather;
    if (state.still) startAnimation();
    $('weather-summary').textContent = 'Weather unavailable';
    $('weather-details').textContent = 'The city’s current weather could not be reached. The atmosphere is neutral, and every memory remains available. Try refreshing when you are connected.';
  } finally { $('weather-retry').disabled = false; }
}
$('weather-retry').addEventListener('click', loadWeather);
window.addEventListener('hashchange', () => {
  const index = scenes.findIndex(scene => scene.id === location.hash.slice(1));
  if (index >= 0) setScene(index);
});
const initialIndex = scenes.findIndex(scene => scene.id === location.hash.slice(1));
setScene(Math.max(0, initialIndex), {initial:true});
resizeCanvas(); setStill(state.still); loadWeather();
