'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const audio = byId('soundscape');
  const video = byId('scene-video');
  const sceneImage = byId('scene-image');
  const player = byId('player');
  const playButton = byId('play-button');
  const seek = byId('seek');
  const reduceMotion = byId('reduce-motion');
  const followButton = byId('follow-button');
  const canvas = byId('audio-canvas');
  const canvasContext = canvas.getContext('2d');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let manifest = {duration: 65, chapters: [], photos: []};
  let chapterIndex = -1;
  let galleryIndex = 0;
  let galleryTrigger = null;
  let followingSound = true;
  let audioContext;
  let analyser;
  let spectrum;
  let samples;
  let animationFrame;
  let smoothedEnergy = 0;
  let manuallyPlayingVideo = false;
  let requestSequence = 0;

  const formatTime = seconds => {
    const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
  };
  const duration = () => Number.isFinite(audio.duration) ? audio.duration : manifest.duration;
  const setStatus = message => { byId('audio-status').textContent = message; };
  function showMessage(message) {
    const element = byId('media-message');
    element.textContent = message;
    element.hidden = !message;
  }
  function setImage(element, source, description) {
    if (!source) return;
    element.src = source;
    element.alt = description || 'A photograph from my trip home to Mexico City';
  }
  function setFollow(value) {
    followingSound = value;
    followButton.setAttribute('aria-pressed', String(value));
    if (value) { followTimeline(true); syncVideoTime(); }
  }
  function syncVideoTime() {
    const chapter = manifest.chapters[chapterIndex];
    if (!chapter || !Number.isFinite(video.duration) || video.duration <= 0 || !followingSound) return;
    const time = Math.max(0, audio.currentTime - chapter.start) % video.duration;
    if (Math.abs(video.currentTime - time) > .8) video.currentTime = time;
  }
  function refreshVideoButton() {
    const button = byId('video-motion-button');
    button.hidden = video.hidden;
    button.textContent = video.paused ? 'Play video' : 'Pause video';
    button.setAttribute('aria-label', video.paused ? 'Play this video' : 'Pause this video');
  }
  async function playVideo() {
    if (video.hidden || !video.getAttribute('src')) return;
    try { await video.play(); } catch (_) { /* The audio remains available if video playback is blocked. */ }
    refreshVideoButton();
  }
  function chooseChapter(index, manual = false) {
    if (index < 0 || index >= manifest.chapters.length) return;
    if (manual) setFollow(false);
    if (chapterIndex === index) return;
    chapterIndex = index;
    const chapter = manifest.chapters[index];
    const isVideo = chapter.type !== 'image' && chapter.type !== 'photo';
    video.pause();
    video.hidden = !isVideo;
    sceneImage.hidden = isVideo;
    if (isVideo) {
      video.src = chapter.src;
      video.poster = chapter.poster || '';
      video.setAttribute('aria-label', chapter.caption || chapter.title);
      video.load();
    } else {
      video.removeAttribute('src');
      setImage(sceneImage, chapter.src, chapter.caption || chapter.title);
    }
    const backdrop = chapter.poster || (isVideo ? '' : chapter.src);
    byId('stage-backdrop').style.backgroundImage = backdrop ? `url("${encodeURI(backdrop).replace(/"/g, '%22')}")` : '';
    byId('scene-title').textContent = chapter.title || 'A moment from home';
    byId('scene-caption').textContent = chapter.caption || '';
    document.querySelectorAll('.scene-button').forEach((button, buttonIndex) => button.setAttribute('aria-pressed', String(buttonIndex === index)));
    if ((!audio.paused || manuallyPlayingVideo) && !reduceMotion.checked) playVideo();
    refreshVideoButton();
  }
  function followTimeline(force = false) {
    if (!followingSound || !manifest.chapters.length) return;
    let index = 0;
    manifest.chapters.forEach((chapter, position) => { if (audio.currentTime >= chapter.start) index = position; });
    if (index !== chapterIndex || force) chooseChapter(index);
  }
  function updateProgress() {
    const total = duration();
    seek.max = total;
    seek.value = audio.currentTime;
    seek.style.setProperty('--progress', `${total > 0 ? audio.currentTime / total * 100 : 0}%`);
    seek.setAttribute('aria-valuetext', `${formatTime(audio.currentTime)} of ${formatTime(total)}`);
    byId('elapsed').textContent = formatTime(audio.currentTime);
    byId('duration').textContent = formatTime(total);
    followTimeline();
  }
  function resetVisuals() {
    smoothedEnergy = 0;
    player.style.setProperty('--media-scale', '1');
    player.style.setProperty('--glow', '0');
    drawSpectrum(false);
  }
  function drawSpectrum(active) {
    if (!canvasContext) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    canvasContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    canvasContext.clearRect(0, 0, width, height);
    canvasContext.strokeStyle = '#ffae27';
    canvasContext.lineWidth = 1;
    if (!active || !analyser) {
      canvasContext.globalAlpha = .45;
      canvasContext.beginPath();
      canvasContext.moveTo(0, height / 2);
      canvasContext.lineTo(width, height / 2);
      canvasContext.stroke();
      canvasContext.globalAlpha = 1;
      return;
    }
    analyser.getByteFrequencyData(spectrum);
    analyser.getByteTimeDomainData(samples);
    let sum = 0;
    for (const sample of samples) { const amplitude = (sample - 128) / 128; sum += amplitude * amplitude; }
    const energy = Math.sqrt(sum / samples.length);
    smoothedEnergy = smoothedEnergy * .8 + Math.min(1, energy * 4) * .2;
    player.style.setProperty('--media-scale', String(1 + smoothedEnergy * .035));
    player.style.setProperty('--glow', String(smoothedEnergy));
    const bars = 48;
    const spacing = width / bars;
    for (let index = 0; index < bars; index++) {
      const bin = Math.floor(2 + Math.pow(index / bars, 1.65) * spectrum.length * .7);
      const value = spectrum[bin] / 255;
      const barHeight = Math.max(1, value * height * .94);
      canvasContext.globalAlpha = .35 + value * .65;
      canvasContext.fillStyle = index % 3 === 0 ? '#ed3c93' : '#ffae27';
      canvasContext.fillRect(index * spacing, (height - barHeight) / 2, Math.max(1, spacing * .38), barHeight);
    }
    canvasContext.globalAlpha = 1;
  }
  function animate() {
    cancelAnimationFrame(animationFrame);
    if (audio.paused || reduceMotion.checked) { resetVisuals(); return; }
    drawSpectrum(true);
    animationFrame = requestAnimationFrame(animate);
  }
  async function prepareAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      if (!audioContext) {
        audioContext = new AudioContextClass();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = .78;
        const source = audioContext.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioContext.destination);
        spectrum = new Uint8Array(analyser.frequencyBinCount);
        samples = new Uint8Array(analyser.fftSize);
      }
      if (audioContext.state === 'suspended') await audioContext.resume();
    } catch (_) { /* Native audio playback still works without reactive effects. */ }
  }
  async function toggleAudio() {
    if (!audio.paused) { audio.pause(); return; }
    const sequence = ++requestSequence;
    setStatus('Opening the soundscape…');
    await prepareAudio();
    if (sequence !== requestSequence) return;
    if (audio.ended) audio.currentTime = 0;
    try { await audio.play(); } catch (_) {
      setStatus('Press play to try again');
      showMessage('The soundscape could not start. Try the simple audio player below, or download the MP3.');
    }
  }
  function applyMotionPreference() {
    document.body.classList.toggle('reduced-motion', reduceMotion.checked);
    if (reduceMotion.checked) { video.pause(); manuallyPlayingVideo = false; resetVisuals(); }
    else if (!audio.paused) { playVideo(); animate(); }
    refreshVideoButton();
  }

  function renderChapters() {
    const list = byId('scene-list');
    list.replaceChildren();
    manifest.chapters.forEach((chapter, index) => {
      const button = document.createElement('button');
      button.className = 'scene-button';
      button.type = 'button';
      button.setAttribute('aria-label', `Show ${chapter.title}`);
      button.setAttribute('aria-pressed', 'false');
      const image = document.createElement('img');
      image.src = chapter.poster || (chapter.type === 'image' ? chapter.src : '');
      image.alt = '';
      image.loading = 'lazy';
      const label = document.createElement('span');
      label.className = 'scene-button-label';
      const title = document.createElement('strong');
      title.textContent = chapter.title;
      const time = document.createElement('time');
      time.textContent = formatTime(chapter.start);
      label.append(title, time);
      button.append(image, label);
      button.addEventListener('click', () => chooseChapter(index, true));
      list.append(button);
    });
  }
  function showPhoto(index, trigger) {
    if (!manifest.photos.length) return;
    galleryIndex = (index + manifest.photos.length) % manifest.photos.length;
    const photo = manifest.photos[galleryIndex];
    const dialog = byId('lightbox');
    if (trigger) galleryTrigger = trigger;
    setImage(byId('lightbox-image'), photo.src, photo.caption || photo.title);
    byId('lightbox-title').textContent = photo.title || 'A moment from home';
    byId('lightbox-caption').textContent = photo.caption || '';
    byId('photo-position').textContent = `${galleryIndex + 1} / ${manifest.photos.length}`;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      document.body.classList.add('dialog-open');
      byId('lightbox-close').focus();
    }
  }
  function closeLightbox() {
    const dialog = byId('lightbox');
    if (typeof dialog.close === 'function') dialog.close();
    else { dialog.removeAttribute('open'); restoreGalleryFocus(); }
  }
  function restoreGalleryFocus() {
    document.body.classList.remove('dialog-open');
    if (galleryTrigger) galleryTrigger.focus();
  }
  function renderPhotos() {
    const gallery = byId('photo-grid');
    gallery.replaceChildren();
    manifest.photos.forEach((photo, index) => {
      const figure = document.createElement('figure');
      figure.className = 'photo-entry';
      const button = document.createElement('button');
      button.className = 'photo-button';
      button.type = 'button';
      button.setAttribute('aria-label', `Enlarge photograph: ${photo.title}`);
      const image = document.createElement('img');
      setImage(image, photo.src, photo.caption || photo.title);
      image.loading = 'lazy';
      const plus = document.createElement('span');
      plus.className = 'enlarge-label';
      plus.textContent = '+';
      plus.setAttribute('aria-hidden', 'true');
      button.append(image, plus);
      button.addEventListener('click', () => showPhoto(index, button));
      const caption = document.createElement('figcaption');
      const title = document.createElement('strong');
      title.textContent = photo.title;
      const description = document.createElement('p');
      description.textContent = photo.caption || '';
      caption.append(title, description);
      figure.append(button, caption);
      gallery.append(figure);
    });
  }
  async function loadManifest() {
    try {
      const response = await fetch('assets/manifest.json');
      if (!response.ok) throw new Error('Media list unavailable');
      const data = await response.json();
      manifest = {duration: Number(data.duration) || 65, audio: data.audio, chapters: Array.isArray(data.chapters) ? data.chapters : [], photos: Array.isArray(data.photos) ? data.photos : []};
      manifest.chapters = manifest.chapters.map(chapter => ({...chapter, start: Number(chapter.start) || 0})).sort((a, b) => a.start - b.start);
      if (manifest.audio && audio.getAttribute('src') !== manifest.audio) { audio.src = manifest.audio; audio.load(); }
      if (manifest.audio) byId('audio-download').href = manifest.audio;
      const first = manifest.photos.find(photo => photo.src.endsWith('/ofrenda.jpg')) || manifest.photos[0] || manifest.chapters[0];
      const second = manifest.photos.find(photo => photo.src.endsWith('/ofrenda.jpg')) || manifest.photos[1] || manifest.chapters[1] || first;
      if (first) { setImage(byId('hero-image'), first.poster || first.src, first.caption || first.title); byId('hero-caption').textContent = first.title || 'A few days back home.'; }
      if (second) setImage(byId('hero-detail-image'), second.poster || second.src, 'Marigolds and candlelight at the base of the ofrenda.');
      byId('stamp-duration').textContent = String(Math.round(manifest.duration));
      document.querySelector('.duration-stamp').setAttribute('aria-label', `${Math.round(manifest.duration)} seconds of Mexico City`);
      if (audio.paused) setStatus(`A ${Math.round(manifest.duration)}-second sound postcard`);
      renderChapters();
      renderPhotos();
      chooseChapter(0);
      updateProgress();
    } catch (_) {
      showMessage('The photographs and videos could not load. Refresh the page to try again. The audio player is still available.');
    }
  }

  playButton.addEventListener('click', toggleAudio);
  audio.volume = .8;
  byId('volume').addEventListener('input', event => { audio.volume = Number(event.target.value); });
  audio.addEventListener('volumechange', () => { byId('volume').value = audio.volume; });
  seek.addEventListener('input', () => { if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value); updateProgress(); syncVideoTime(); });
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', updateProgress);
  audio.addEventListener('seeked', syncVideoTime);
  audio.addEventListener('play', async () => {
    player.classList.add('is-playing');
    playButton.setAttribute('aria-label', 'Pause soundscape');
    byId('live-label').textContent = 'Listening now';
    setStatus('Mexico City, through my ears');
    showMessage('');
    syncVideoTime();
    if (!reduceMotion.checked) playVideo();
    await prepareAudio();
    animate();
  });
  audio.addEventListener('pause', () => {
    requestSequence++;
    player.classList.remove('is-playing');
    playButton.setAttribute('aria-label', 'Play soundscape');
    byId('live-label').textContent = 'A moment of quiet';
    setStatus(audio.ended ? 'A little closer to home. Listen again?' : 'Paused. Stay a while.');
    video.pause();
    manuallyPlayingVideo = false;
    cancelAnimationFrame(animationFrame);
    resetVisuals();
  });
  audio.addEventListener('ended', () => { playButton.setAttribute('aria-label', 'Replay soundscape'); byId('live-label').textContent = 'Until next time'; setStatus('A little closer to home. Listen again?'); });
  audio.addEventListener('error', () => { setStatus('The audio could not load'); showMessage('The soundscape is unavailable right now. Refresh the page, or try downloading the MP3 below.'); });
  video.addEventListener('loadedmetadata', () => { syncVideoTime(); if ((!audio.paused || manuallyPlayingVideo) && !reduceMotion.checked) playVideo(); });
  video.addEventListener('play', refreshVideoButton);
  video.addEventListener('pause', refreshVideoButton);
  video.addEventListener('error', () => { refreshVideoButton(); byId('video-motion-button').textContent = 'Video unavailable'; });
  byId('video-motion-button').addEventListener('click', () => { if (video.paused) { manuallyPlayingVideo = true; playVideo(); } else { manuallyPlayingVideo = false; video.pause(); } });
  followButton.addEventListener('click', () => setFollow(!followingSound));
  reduceMotion.checked = motionPreference.matches;
  reduceMotion.addEventListener('change', applyMotionPreference);
  const preferenceChanged = event => { reduceMotion.checked = event.matches; applyMotionPreference(); };
  if (motionPreference.addEventListener) motionPreference.addEventListener('change', preferenceChanged);
  applyMotionPreference();
  byId('lightbox-close').addEventListener('click', closeLightbox);
  byId('lightbox').addEventListener('close', restoreGalleryFocus);
  byId('lightbox').addEventListener('click', event => { if (event.target === byId('lightbox')) { const rect = event.target.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeLightbox(); } });
  byId('previous-photo').addEventListener('click', () => showPhoto(galleryIndex - 1));
  byId('next-photo').addEventListener('click', () => showPhoto(galleryIndex + 1));
  byId('lightbox').addEventListener('keydown', event => { if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(galleryIndex - 1); } if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(galleryIndex + 1); } if (event.key === 'Escape' && typeof event.currentTarget.close !== 'function') closeLightbox(); });
  window.addEventListener('resize', () => { if (audio.paused || reduceMotion.checked) drawSpectrum(false); });
  window.addEventListener('pagehide', () => { audio.pause(); video.pause(); });
  drawSpectrum(false);
  loadManifest();
})();
