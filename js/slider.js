// =============================================
//  SUNRISE ACADEMY – HERO SLIDER
// =============================================

class HeroSlider {
  constructor(selector) {
    this.wrap    = document.querySelector(selector);
    if (!this.wrap) return;
    this.track   = this.wrap.querySelector('.slider-track');
    this.prevBtn = this.wrap.querySelector('.slider-prev');
    this.nextBtn = this.wrap.querySelector('.slider-next');
    this.dotsWrap= this.wrap.querySelector('.slider-dots');
    this.counter = this.wrap.querySelector('.slider-counter');
    this.current = 0;
    this.slides  = [];
    this.timer   = null;
    this.interval= 5000;
    this.load();
  }

  load() {
    const data = DB.getSlider();
    if (!data.length) return;
    this.slides = data;
    this.render();
    this.bind();
    this.startAuto();
  }

  render() {
    this.track.innerHTML = this.slides.map((s, i) => `
      <div class="slide" style="background-image:url('${s.image}')" data-index="${i}">
        <div class="slide-content">
          <div class="slide-badge"><i class="fas fa-graduation-cap"></i> Sunrise Academy</div>
          <h1 class="slide-title">${s.title}</h1>
          <p class="slide-subtitle">${s.subtitle}</p>
          <div class="slide-actions">
            <a href="about.html" class="btn btn-primary"><i class="fas fa-info-circle"></i> Learn More</a>
            <a href="gallery.html" class="btn btn-outline"><i class="fas fa-images"></i> Gallery</a>
          </div>
        </div>
      </div>`).join('');

    // Dots
    if (this.dotsWrap) {
      this.dotsWrap.innerHTML = this.slides.map((_, i) =>
        `<div class="slider-dot ${i === 0 ? 'active' : ''}" data-idx="${i}"></div>`
      ).join('');
    }
    this.updateUI();
  }

  bind() {
    if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.go(this.current - 1));
    if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.go(this.current + 1));

    if (this.dotsWrap) {
      this.dotsWrap.addEventListener('click', e => {
        const dot = e.target.closest('.slider-dot');
        if (dot) this.go(+dot.dataset.idx);
      });
    }

    // Touch swipe
    let startX = 0;
    this.wrap.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    this.wrap.addEventListener('touchend',   e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) this.go(this.current + (diff > 0 ? 1 : -1));
    }, { passive: true });

    // Keyboard
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  this.go(this.current - 1);
      if (e.key === 'ArrowRight') this.go(this.current + 1);
    });

    // Pause on hover
    this.wrap.addEventListener('mouseenter', () => this.stopAuto());
    this.wrap.addEventListener('mouseleave', () => this.startAuto());
  }

  go(idx) {
    const len = this.slides.length;
    this.current = ((idx % len) + len) % len;
    this.updateUI();
  }

  updateUI() {
    this.track.style.transform = `translateX(-${this.current * 100}%)`;
    document.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === this.current);
    });
    if (this.counter) {
      this.counter.innerHTML = `<span>${this.current + 1}</span> / ${this.slides.length}`;
    }
  }

  startAuto() {
    this.stopAuto();
    this.timer = setInterval(() => this.go(this.current + 1), this.interval);
  }

  stopAuto() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new HeroSlider('.hero');
});
