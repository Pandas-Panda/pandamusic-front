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
    slides[i].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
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