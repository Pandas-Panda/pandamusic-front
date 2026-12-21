const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Carousel: arrows + dots
const carousel = document.getElementById('carousel');
const dotsWrap = document.getElementById('carDots');
const prevBtn = document.getElementById('carPrev');
const nextBtn = document.getElementById('carNext');

if (carousel && dotsWrap) {
  const slides = Array.from(carousel.children);
  slides.forEach((_, i) => {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => scrollToSlide(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function scrollToSlide(i) {
    slides[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  function currentIndex() {
    const scrollLeft = carousel.scrollLeft;
    let closest = 0, min = Infinity;
    slides.forEach((s, i) => {
      const diff = Math.abs(s.offsetLeft - scrollLeft);
      if (diff < min) { min = diff; closest = i; }
    });
    return closest;
  }

  function updateDots() {
    const idx = currentIndex();
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  prevBtn && prevBtn.addEventListener('click', () => scrollToSlide(Math.max(0, currentIndex() - 1)));
  nextBtn && nextBtn.addEventListener('click', () => scrollToSlide(Math.min(slides.length - 1, currentIndex() + 1)));
  carousel.addEventListener('scroll', () => { window.requestAnimationFrame(updateDots); }, { passive: true });
}

// ───── Fullscreen screenshot viewer ─────
// Every screenshot used across the page (feature rows + carousel) shares
// this single list/order, so Next/Prev always cycles through all of them,
// no matter which image the viewer was opened from.
(function () {
  const FS_ORDER = ["splash", "playlists-home", "playlist-detail", "playlist-menu", "search",
    "song-menu", "now-playing", "notification", "games-tab", "panda-2048",
    "profile-stats", "profile-security", "profile-madeby"];
  const FS_ALT = {
    "splash": "PandaMusic splash screen",
    "playlists-home": "PandaMusic playlists home screen",
    "playlist-detail": "Playlist detail screen",
    "playlist-menu": "Playlist options menu",
    "search": "PandaMusic search screen",
    "song-menu": "Song options menu",
    "now-playing": "PandaMusic now playing screen",
    "notification": "Playback notification",
    "games-tab": "Games tab",
    "panda-2048": "Panda 2048 gameplay",
    "profile-stats": "Profile stats",
    "profile-security": "Security settings",
    "profile-madeby": "About the developer"
  };

  const viewer = document.getElementById('fsViewer');
  if (!viewer) return;

  const stageImg = document.getElementById('fsImage');
  const counter = document.getElementById('fsCounter');
  const btnBack = document.getElementById('fsBack');
  const btnPrev = document.getElementById('fsPrev');
  const btnNext = document.getElementById('fsNext');
  let currentIndex = 0;

  function render(i) {
    currentIndex = (i + FS_ORDER.length) % FS_ORDER.length;
    const name = FS_ORDER[currentIndex];
    stageImg.src = "assets/screenshots/" + name + ".webp";
    stageImg.alt = FS_ALT[name] || name;
    if (counter) counter.textContent = (currentIndex + 1) + " / " + FS_ORDER.length;
  }

  function openViewer(i) {
    render(i);
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeViewer() {
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.fs-trigger').forEach((img) => {
    img.addEventListener('click', () => {
      const i = parseInt(img.getAttribute('data-fs-index'), 10) || 0;
      openViewer(i);
    });
  });

  const openBtn = document.getElementById('fsOpenBtn');
  if (openBtn) {
    openBtn.addEventListener('click', () => openViewer(currentIndex));
  }

  btnBack.addEventListener('click', closeViewer);
  btnPrev.addEventListener('click', () => render(currentIndex - 1));
  btnNext.addEventListener('click', () => render(currentIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (!viewer.classList.contains('open')) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') render(currentIndex - 1);
    if (e.key === 'ArrowRight') render(currentIndex + 1);
  });

  // swipe support
  let touchStartX = null;
  viewer.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx > 50) render(currentIndex - 1);
    else if (dx < -50) render(currentIndex + 1);
    touchStartX = null;
  }, { passive: true });
})();