import { albums } from './albums.js?v=food-1';
import { fetchCityWeather, CITY_TIME_ZONE } from './weather.js?v=album-1';

const $ = (id) => document.getElementById(id);
const dialog = $('album-dialog');
const audio = $('soundscape');
const storageKey = 'de-vuelta-album-v1';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const state = { book: -1, page: 0, flipped: false, still: reducedMotion.matches, bookmarks: {}, visited: new Set(), weather: null };
let lastFocusedBook = null;
let audioContext, analyser, audioData, audioFrame;
let soundRequest = 0;
let gestureEndedAt = -1000;

// Persistence is optional: blocked storage never prevents opening the album.
function restoreBookmarks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const album of albums) {
      const page = saved.bookmarks?.[album.id];
      if (Number.isInteger(page) && page >= 0 && page < album.pages.length) state.bookmarks[album.id] = page;
      if (Array.isArray(saved.visited) && saved.visited.includes(album.id)) state.visited.add(album.id);
    }
  } catch { /* A fresh shelf is the fallback for unavailable or old storage. */ }
}
function saveBookmarks() {
  try { localStorage.setItem(storageKey, JSON.stringify({ bookmarks: state.bookmarks, visited: [...state.visited] })); } catch { /* Keep this visit in memory. */ }
}
function announce(text) { (dialog.open ? $('reader-announcement') : $('announcement')).textContent = text; }
function updateProgress() {
  $('visited-count').textContent = `${state.visited.size} of ${albums.length} collections opened`;
  document.querySelectorAll('.book').forEach((button) => {
    const album = albums.find(item => item.id === button.dataset.book);
    const isFoodMemory = button.dataset.page !== undefined;
    const page = Number(button.dataset.page);
    const bookmarked = isFoodMemory
      ? state.visited.has(album.id) && state.bookmarks[album.id] === page
      : state.visited.has(album.id);
    button.classList.toggle('visited', bookmarked);
    const label = isFoodMemory
      ? `${album.pages[page].label}, food memory ${page + 1} of ${album.pages.length}`
      : album.title.replace('\n', ' ');
    button.setAttribute('aria-label', `Open ${label}${bookmarked ? ', bookmarked' : ''}`);
  });
}

// Food spines are direct entry points into the existing La mesa page array.
// Their short titles fit a smaller book; the reader retains each full caption.
const foodSpines = [
  ['Buenos días', '#b97843', 231], ['A la mesa', '#8b4938', 214],
  ['Fruta fresca', '#8d605b', 239], ['Del mar', '#617663', 221],
  ['La tostada', '#b28a42', 245], ['Los tacos', '#a75639', 225],
  ['Verde', '#596f50', 234], ['Para dos', '#785059', 217],
  ['La cena', '#835c43', 242], ['Algo dulce', '#a37a3d', 228],
  ['Dos cucharas', '#a66463', 237]
];
function createShelfBook(album, index, page, copy, canonical) {
  const food = Number.isInteger(page);
  const memory = food ? album.pages[page] : null;
  const [short, color, height] = food ? foodSpines[page] : [album.short, album.color, album.height];
  const button = document.createElement('button');
  button.className = food ? 'book food-book' : 'book';
  button.dataset.book = album.id;
  button.dataset.copy = copy;
  if (canonical) button.dataset.canonical = 'true';
  else button.tabIndex = -1;
  if (food) button.dataset.page = page;
  button.setAttribute('aria-haspopup', 'dialog');
  for (const [name, value] of Object.entries({ '--book-color': color, '--book-ink': album.ink, '--height': height, '--tilt': food ? [-2, 1, 0, -1, 2][page % 5] : album.tilt })) button.style.setProperty(name, value);
  const spine = document.createElement('span');
  spine.className = 'book-spine';
  spine.setAttribute('aria-hidden', 'true');
  for (const [className, text] of [['spine-flower', '✳'], ['spine-title', short], ['spine-bottom', food ? 'MÉX' : 'CDMX']]) {
    const span = document.createElement('span'); span.className = className; span.textContent = text; spine.append(span);
  }
  const cover = document.createElement('span'); cover.className = 'book-cover'; cover.setAttribute('aria-hidden', 'true');
  const title = document.createElement('span'); title.className = 'cover-title'; title.textContent = food ? memory.label : album.title;
  const image = document.createElement('img'); image.className = 'cover-image'; image.src = `assets/${food ? memory.file : album.cover}.jpg`; image.alt = ''; image.draggable = false;
  const byline = document.createElement('span'); byline.className = 'cover-author'; byline.textContent = food ? 'Sabores de México' : 'Sofía Carrillo · México';
  cover.append(title, image, byline);
  const bookmark = document.createElement('span'); bookmark.className = 'bookmark'; bookmark.setAttribute('aria-hidden', 'true');
  button.append(spine, cover, bookmark);
  button.addEventListener('click', (event) => {
    if (event.detail === 0 || performance.now() - gestureEndedAt > 250) openBook(index, page, button);
  });
  return button;
}
function buildShelf() {
  const city = albums.map((album, index) => ({ album, index })).filter(item => item.album.id !== 'mesa');
  const foodIndex = albums.findIndex(album => album.id === 'mesa');
  // Repeated entry points reuse the same media, pages, and bookmark state.
  for (let copy = 0; copy < 5; copy++) {
    city.forEach(({ album, index }) => $('bookshelf').append(createShelfBook(album, index, undefined, copy, copy === 2)));
  }
  for (let copy = 0; copy < 3; copy++) {
    albums[foodIndex].pages.forEach((_, page) => $('food-bookshelf').append(createShelfBook(albums[foodIndex], foodIndex, page, copy, copy === 1)));
  }
  document.querySelectorAll('.shelf-scroll').forEach((scroll) => {
    const first = scroll.querySelector('.book');
    const middle = scroll.querySelector('[data-canonical]');
    scroll.scrollLeft = middle.offsetLeft - first.offsetLeft;
    attachShelfGestures(scroll);
  });
  updateProgress();
}

// One gesture owns the pointer: sideways browses; an upward pull opens.
// Touch horizontal scrolling stays native, including its momentum.
function attachShelfGestures(scroll) {
  let gesture = null;
  const freezeWidths = () => {
    const books = [...scroll.querySelectorAll('.book')];
    const widths = books.map(book => getComputedStyle(book).flexBasis);
    books.forEach((book, index) => { book.style.flexBasis = widths[index]; });
    scroll.classList.add('is-dragging');
  };
  const finish = (event) => {
    // Touch buttons have implicit capture; transferring it to the shelf is not an end.
    if (event.type === 'lostpointercapture' && event.target !== scroll) return;
    if (!gesture || gesture.id !== event.pointerId) return;
    const current = gesture;
    gesture = null;
    const pulled = event.type === 'pointerup' && current.axis === 'y' && current.book && event.clientY - current.y < -45 && Math.abs(event.clientX - current.x) < 70;
    if (current.axis) gestureEndedAt = performance.now();
    current.book?.style.removeProperty('--pull');
    scroll.classList.remove('is-dragging');
    scroll.querySelectorAll('.book').forEach(book => book.style.removeProperty('flex-basis'));
    if (scroll.hasPointerCapture(current.id)) scroll.releasePointerCapture(current.id);
    if (pulled) {
      const index = albums.findIndex(album => album.id === current.book.dataset.book);
      const page = current.book.dataset.page === undefined ? undefined : Number(current.book.dataset.page);
      openBook(index, page, current.book);
    }
  };
  scroll.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    // A fresh press is intentional; suppress only the click from the old drag.
    gestureEndedAt = -1000;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, left: scroll.scrollLeft, axis: null, book: event.target.closest('.book') };
  });
  scroll.addEventListener('pointermove', (event) => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      if (Math.abs(dx) > Math.abs(dy) * 1.2) {
        gesture.axis = 'x';
        if (event.pointerType !== 'touch') { freezeWidths(); scroll.setPointerCapture(event.pointerId); }
      } else if (gesture.book && Math.abs(dy) > Math.abs(dx) * 1.2) {
        gesture.axis = 'y';
        scroll.setPointerCapture(event.pointerId);
      }
    }
    if (gesture.axis === 'x' && event.pointerType !== 'touch') {
      event.preventDefault();
      scroll.scrollLeft = gesture.left - dx;
    } else if (gesture.axis === 'y' && !state.still) {
      gesture.book.style.setProperty('--pull', `${Math.min(0, Math.max(-75, dy))}px`);
    }
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) scroll.addEventListener(event, finish);
  scroll.addEventListener('pointerleave', () => { if (gesture && !gesture.axis) gesture = null; });
  scroll.addEventListener('dragstart', (event) => event.preventDefault());
  scroll.addEventListener('keydown', (event) => {
    if (event.target !== scroll || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const left = event.key === 'Home' ? 0 : event.key === 'End' ? scroll.scrollWidth : scroll.scrollLeft + scroll.clientWidth * .65 * (event.key === 'ArrowLeft' ? -1 : 1);
    scroll.scrollTo({ left, behavior: state.still ? 'auto' : 'smooth' });
  });
}

function setRoute() {
  const hash = state.book < 0 ? '#shelf' : `#${albums[state.book].id}/${state.page + 1}`;
  history.replaceState(null, '', hash);
}
function openBook(index, page, trigger) {
  if (!albums[index]) return;
  pauseMedia();
  state.book = index;
  const album = albums[index];
  state.page = Number.isInteger(page) ? Math.max(0, Math.min(page, album.pages.length - 1)) : (state.bookmarks[album.id] || 0);
  lastFocusedBook = trigger || document.querySelector(`[data-canonical][data-book="${album.id}"][data-page="${state.page}"]`) || document.querySelector(`[data-canonical][data-book="${album.id}"]`);
  state.visited.add(album.id);
  if (!dialog.open) dialog.showModal();
  renderPage(); updateProgress(); setRoute();
  dialog.scrollTop = 0;
  $('close-album').focus({ preventScroll: true });
}
function closeBook() {
  pauseMedia();
  if (dialog.open) dialog.close();
  state.book = -1; setRoute();
  lastFocusedBook?.focus({ preventScroll: true });
  lastFocusedBook?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function renderPage(direction = '') {
  const album = albums[state.book];
  const page = album.pages[state.page];
  state.flipped = false;
  $('photo-card').classList.remove('flipped');
  updateFlipState();
  $('open-album').style.setProperty('--album-color', album.color);
  $('album-category').textContent = album.category;
  $('album-title').textContent = album.title;
  $('album-subtitle').textContent = album.subtitle;
  $('page-kicker').textContent = `${page.type === 'video' ? 'A moving picture' : 'A photograph'} · Mexico City`;
  $('page-title-note').textContent = page.label;
  $('page-caption').textContent = page.caption;
  $('back-note').textContent = page.note;
  $('photo-label').textContent = page.label;
  const media = document.createElement(page.type === 'video' ? 'video' : 'img');
  if (page.type === 'video') {
    media.src = `assets/${page.file}.mp4`;
    media.poster = `assets/${page.file}.jpg`;
    media.controls = true; media.playsInline = true; media.muted = true; media.preload = 'metadata';
    media.setAttribute('aria-label', `${page.label}. Silent video; use Listen to this memory for the field recording.`);
  } else {
    media.src = `assets/${page.file}.jpg`; media.alt = page.caption; media.draggable = false;
  }
  media.addEventListener('error', () => {
    const message = document.createElement('p'); message.textContent = 'This memory could not load. Try reopening the book.';
    $('media-mount').replaceChildren(message);
  }, { once: true });
  $('media-mount').replaceChildren(media);
  $('flip-button').textContent = page.type === 'video' ? 'Read the note behind this scene' : 'Turn the photograph over';
  $('previous-page').disabled = state.page === 0;
  $('next-page').disabled = state.page === album.pages.length - 1;
  $('page-corner').disabled = state.page === album.pages.length - 1;
  $('page-count').textContent = `${state.page + 1} / ${album.pages.length}`;
  $('reader-progress').textContent = `${album.short} · Collection ${state.book + 1} of ${albums.length}`;
  $('next-book').textContent = state.book === albums.length - 1 ? 'Return to the first collection' : 'Open the next collection';
  state.bookmarks[album.id] = state.page; saveBookmarks(); updateProgress();
  $('open-album').classList.remove('turn-next', 'turn-previous');
  if (direction && !state.still) {
    void $('open-album').offsetWidth; // Restart the page-turn transition.
    $('open-album').classList.add(`turn-${direction}`);
  }
  announce(`${album.short}, page ${state.page + 1} of ${album.pages.length}. ${page.label}.`);
}
function turnPage(step) {
  if (state.book < 0) return;
  const next = state.page + step;
  if (next < 0 || next >= albums[state.book].pages.length) return;
  pauseMedia(); state.page = next; renderPage(step > 0 ? 'next' : 'previous'); setRoute();
}
function updateFlipState() {
  $('photo-front').inert = state.flipped;
  $('photo-front').setAttribute('aria-hidden', String(state.flipped));
  $('photo-back').setAttribute('aria-hidden', String(!state.flipped));
  $('flip-button').setAttribute('aria-pressed', String(state.flipped));
}
function flipPhoto() {
  state.flipped = !state.flipped;
  $('media-mount').querySelector('video')?.pause();
  $('photo-card').classList.toggle('flipped', state.flipped);
  updateFlipState();
  const type = albums[state.book].pages[state.page].type;
  $('flip-button').textContent = state.flipped ? 'Return to the picture' : type === 'video' ? 'Read the note behind this scene' : 'Turn the photograph over';
  announce(state.flipped ? albums[state.book].pages[state.page].note : 'Picture showing.');
}

// Swiping the paper or dragging its corner turns pages. Native video controls
// are excluded so seeking and volume gestures keep their normal behaviour.
function attachPageSwipe() {
  let start = null;
  $('open-album').addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    start = null;
    if (event.target.closest('video,button,a')) return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  });
  $('open-album').addEventListener('pointerup', (event) => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (event.currentTarget.hasPointerCapture(start.id)) event.currentTarget.releasePointerCapture(start.id);
    start = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) turnPage(dx < 0 ? 1 : -1);
  });
  $('open-album').addEventListener('pointercancel', () => { start = null; });
  let cornerX = null, cornerDragged = false;
  $('page-corner').addEventListener('pointerdown', (event) => {
    cornerX = event.clientX; cornerDragged = false; event.currentTarget.setPointerCapture(event.pointerId);
  });
  $('page-corner').addEventListener('pointerup', (event) => {
    if (cornerX !== null && cornerX - event.clientX > 25) { cornerDragged = true; turnPage(1); }
    cornerX = null;
  });
  $('page-corner').addEventListener('pointercancel', () => { cornerX = null; });
  $('page-corner').addEventListener('click', () => { if (!cornerDragged) turnPage(1); cornerDragged = false; });
}

function pauseMedia() {
  soundRequest += 1;
  audio.pause();
  $('media-mount').querySelector('video')?.pause();
  updateSoundButton();
}
function updateSoundButton() {
  const playing = !audio.paused;
  $('memory-sound').setAttribute('aria-pressed', String(playing));
  $('sound-label').textContent = playing ? 'Pause the memory' : 'Listen to this memory';
  if (!playing) { cancelAnimationFrame(audioFrame); $('memory-sound').style.setProperty('--energy', 0); }
}
function initialiseAudio() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine || audioContext) return;
  audioContext = new AudioEngine();
  const source = audioContext.createMediaElementSource(audio);
  analyser = audioContext.createAnalyser(); analyser.fftSize = 256;
  source.connect(analyser); analyser.connect(audioContext.destination);
  audioData = new Uint8Array(analyser.frequencyBinCount);
}
function drawSound() {
  if (audio.paused || state.still || !analyser) return;
  analyser.getByteTimeDomainData(audioData);
  const rms = Math.sqrt(audioData.reduce((sum, sample) => sum + ((sample - 128) / 128) ** 2, 0) / audioData.length);
  $('memory-sound').style.setProperty('--energy', Math.min(1, rms * 4));
  audioFrame = requestAnimationFrame(drawSound);
}
async function toggleSound() {
  if (!audio.paused) { soundRequest += 1; audio.pause(); return; }
  const request = ++soundRequest;
  const requestedBook = state.book;
  try {
    initialiseAudio();
    await audioContext?.resume();
    if (request !== soundRequest || !dialog.open || state.book !== requestedBook) return;
    const [start, end] = albums[state.book].sound;
    if (audio.currentTime < start || audio.currentTime >= end - .1) audio.currentTime = start;
    await audio.play();
    if (request !== soundRequest || !dialog.open || state.book !== requestedBook) { audio.pause(); return; }
    updateSoundButton(); drawSound();
  } catch {
    announce('Sound could not start. Please try again.'); updateSoundButton();
  }
}
audio.addEventListener('pause', updateSoundButton);
audio.addEventListener('timeupdate', () => {
  if (state.book >= 0 && !audio.paused) {
    const [start, end] = albums[state.book].sound;
    if (audio.currentTime >= end - .05) audio.currentTime = start;
  }
});
audio.addEventListener('ended', () => {
  if (state.book >= 0) { audio.currentTime = albums[state.book].sound[0]; audio.play().catch(updateSoundButton); }
});
function setStillness(value) {
  state.still = value;
  document.body.classList.toggle('still', value);
  document.body.classList.toggle('motion-allowed', !value);
  $('motion-button').setAttribute('aria-pressed', String(value));
  if (value) { $('media-mount').querySelector('video')?.pause(); cancelAnimationFrame(audioFrame); $('memory-sound').style.setProperty('--energy', 0); }
  else if (!audio.paused) drawSound();
}

async function refreshWeather() {
  $('refresh-weather').disabled = true;
  $('weather-summary').textContent = 'Connecting to Mexico City…';
  try {
    state.weather = await fetchCityWeather();
    const weather = state.weather;
    document.body.dataset.weather = weather.mood;
    document.body.dataset.night = String(!weather.isDay);
    document.documentElement.style.setProperty('--light', weather.mood === 'clear' ? 'rgba(255, 245, 207, .5)' : 'rgba(239, 243, 247, .28)');
    $('weather-summary').textContent = `Mexico City · ${Math.round(weather.temperature)}°C · ${weather.condition}`;
    const time = new Intl.DateTimeFormat('en', { timeZone: CITY_TIME_ZONE, hour: 'numeric', minute: '2-digit' }).format(new Date(weather.observedAt));
    $('weather-detail').textContent = `${weather.condition}, ${Math.round(weather.temperature)}°C. Wind ${Math.round(weather.wind)} km/h. Modelled conditions for ${time}, Mexico City time. ${weather.isDay ? 'Daylight' : 'Evening light'} falls across the shelf.`;
  } catch {
    state.weather = null;
    delete document.body.dataset.weather; delete document.body.dataset.night;
    document.documentElement.style.removeProperty('--light');
    $('weather-summary').textContent = 'Mexico City · weather unavailable';
    $('weather-detail').textContent = 'The city’s weather could not be reached. The shelf is using neutral light; every book still opens.';
  } finally { $('refresh-weather').disabled = false; }
}

function readRoute() {
  const [id, pageText] = location.hash.slice(1).split('/');
  const legacy = { drift: 'agua', look: 'agua', gather: 'mesa', remember: 'memoria', listen: 'musica', resound: 'eco' };
  const index = albums.findIndex(album => album.id === (legacy[id] || id));
  if (index >= 0) openBook(index, pageText ? Number(pageText) - 1 : undefined);
  else if (dialog.open) closeBook();
}
$('close-album').addEventListener('click', closeBook);
dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeBook(); });
$('previous-page').addEventListener('click', () => turnPage(-1));
$('next-page').addEventListener('click', () => turnPage(1));
$('next-book').addEventListener('click', () => openBook((state.book + 1) % albums.length));
$('flip-button').addEventListener('click', flipPhoto);
$('memory-sound').addEventListener('click', toggleSound);
$('motion-button').addEventListener('click', () => setStillness(!state.still));
$('weather-button').addEventListener('click', () => $('weather-dialog').showModal());
$('about-button').addEventListener('click', () => $('about-dialog').showModal());
$('refresh-weather').addEventListener('click', refreshWeather);
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).close()));
document.addEventListener('keydown', (event) => {
  if (!dialog.open || event.target.closest('video,input,textarea')) return;
  if (event.key === 'ArrowRight') { event.preventDefault(); turnPage(1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); turnPage(-1); }
});
window.addEventListener('hashchange', readRoute);
window.addEventListener('pagehide', pauseMedia);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseMedia(); });
reducedMotion.addEventListener('change', (event) => setStillness(event.matches));
restoreBookmarks(); buildShelf(); attachPageSwipe(); setStillness(state.still); readRoute(); refreshWeather();
if (location.protocol === 'file:') announce('For all interactions, open this album on its GitHub Pages website.');
