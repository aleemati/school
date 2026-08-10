// =============================================
//  SUNRISE ACADEMY – GALLERY & LIGHTBOX
// =============================================

/* ── Image Gallery ────────────────────────── */
class ImageGallery {
  constructor(gridSelector, tabsSelector) {
    this.grid   = document.querySelector(gridSelector);
    this.tabsEl = document.querySelector(tabsSelector);
    if (!this.grid) return;

    this.images     = DB.getImages();
    this.categories = DB.getImageCategories();
    this.activecat  = 'All';

    // Lightbox state
    this.lightboxOverlay = null;
    this.lightboxImg     = null;
    this.lightboxCap     = null;
    this.lightboxFiltered= [];
    this.lightboxIdx     = 0;

    this.buildTabs();
    this.render();
    this.buildLightbox();
  }

  buildTabs() {
    if (!this.tabsEl) return;
    this.tabsEl.innerHTML = this.categories.map(cat =>
      `<button class="tab-btn ${cat === 'All' ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
    ).join('');

    this.tabsEl.addEventListener('click', e => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      this.tabsEl.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      this.activecat = btn.dataset.cat;
      this.render();
    });
  }

  filtered() {
    return this.activecat === 'All'
      ? this.images
      : this.images.filter(i => i.category === this.activecat);
  }

  render() {
    const imgs = this.filtered();
    if (!imgs.length) {
      this.grid.innerHTML = '<div class="empty-state"><i class="fas fa-images"></i><h4>No Images Yet</h4></div>';
      return;
    }
    this.grid.innerHTML = imgs.map((img, i) => `
      <div class="gallery-item animate-on-scroll" data-idx="${i}" data-id="${img.id}">
        <img src="${img.url}" alt="${img.caption}" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400&q=60'">
        <div class="gallery-item-overlay">
          <div class="gallery-item-cat">${img.category}</div>
          <div class="gallery-item-caption">${img.caption}</div>
        </div>
        <div class="gallery-zoom"><i class="fas fa-expand"></i></div>
      </div>`).join('');

    // Re-bind scroll animations
    initScrollAnimate();

    this.grid.querySelectorAll('.gallery-item').forEach(el => {
      el.addEventListener('click', () => {
        this.lightboxFiltered = imgs;
        this.openLightbox(+el.dataset.idx);
      });
    });
  }

  buildLightbox() {
    this.lightboxOverlay = document.createElement('div');
    this.lightboxOverlay.className = 'modal-overlay';
    this.lightboxOverlay.innerHTML = `
      <button class="modal-close" id="lbClose"><i class="fas fa-times"></i></button>
      <button class="lightbox-nav lightbox-prev" id="lbPrev"><i class="fas fa-chevron-left"></i></button>
      <div style="text-align:center; max-width:90vw;">
        <img class="lightbox-img" id="lbImg" src="" alt="" />
        <p class="lightbox-caption" id="lbCap"></p>
      </div>
      <button class="lightbox-nav lightbox-next" id="lbNext"><i class="fas fa-chevron-right"></i></button>`;
    document.body.appendChild(this.lightboxOverlay);

    this.lightboxImg = this.lightboxOverlay.querySelector('#lbImg');
    this.lightboxCap = this.lightboxOverlay.querySelector('#lbCap');

    this.lightboxOverlay.querySelector('#lbClose').addEventListener('click', () => this.closeLightbox());
    this.lightboxOverlay.querySelector('#lbPrev').addEventListener('click', () => this.lbNav(-1));
    this.lightboxOverlay.querySelector('#lbNext').addEventListener('click', () => this.lbNav(1));
    this.lightboxOverlay.addEventListener('click', e => { if (e.target === this.lightboxOverlay) this.closeLightbox(); });

    document.addEventListener('keydown', e => {
      if (!this.lightboxOverlay.classList.contains('active')) return;
      if (e.key === 'Escape')      this.closeLightbox();
      if (e.key === 'ArrowLeft')   this.lbNav(-1);
      if (e.key === 'ArrowRight')  this.lbNav(1);
    });
  }

  openLightbox(idx) {
    this.lightboxIdx = idx;
    this.updateLightbox();
    this.lightboxOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    this.lightboxOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  lbNav(dir) {
    const len = this.lightboxFiltered.length;
    this.lightboxIdx = ((this.lightboxIdx + dir) % len + len) % len;
    this.updateLightbox();
  }

  updateLightbox() {
    const img = this.lightboxFiltered[this.lightboxIdx];
    if (!img) return;
    this.lightboxImg.src = img.url;
    this.lightboxImg.alt = img.caption;
    this.lightboxCap.textContent = `${img.caption} — ${img.category}`;
  }
}

/* ── Video Gallery ────────────────────────── */
class VideoGallery {
  constructor(gridSelector) {
    this.grid = document.querySelector(gridSelector);
    if (!this.grid) return;
    this.modal = null;
    this.render();
    this.buildModal();
  }

  render() {
    const videos = DB.getVideos();
    if (!videos.length) {
      this.grid.innerHTML = '<div class="empty-state"><i class="fas fa-video"></i><h4>No Videos Yet</h4></div>';
      return;
    }
    this.grid.innerHTML = videos.map(v => `
      <div class="video-card animate-on-scroll" data-url="${v.embedUrl}">
        <div class="video-thumb">
          <img src="${v.thumbnail || 'https://images.unsplash.com/photo-1533488765986-dfa2a9939acd?w=600'}"
               alt="${v.title}" loading="lazy"
               onerror="this.src='https://images.unsplash.com/photo-1533488765986-dfa2a9939acd?w=400'">
          <div class="video-play-btn"><i class="fas fa-play"></i></div>
        </div>
        <div class="video-info">
          <h4>${v.title}</h4>
          <p>${v.description || ''}</p>
        </div>
      </div>`).join('');

    initScrollAnimate();

    this.grid.querySelectorAll('.video-card').forEach(card => {
      card.addEventListener('click', () => this.openVideo(card.dataset.url, card.querySelector('h4').textContent));
    });
  }

  buildModal() {
    this.modal = document.createElement('div');
    this.modal.className = 'modal-overlay';
    this.modal.innerHTML = `
      <button class="modal-close" id="vidClose"><i class="fas fa-times"></i></button>
      <div style="width:min(900px,95vw);">
        <div style="position:relative;padding-bottom:56.25%;height:0;border-radius:12px;overflow:hidden;">
          <iframe id="vidFrame" src="" frameborder="0" allowfullscreen
            style="position:absolute;inset:0;width:100%;height:100%;"></iframe>
        </div>
        <p id="vidTitle" style="text-align:center;color:rgba(255,255,255,0.8);margin-top:16px;font-size:1rem;font-weight:600;"></p>
      </div>`;
    document.body.appendChild(this.modal);

    this.modal.querySelector('#vidClose').addEventListener('click', () => this.closeVideo());
    this.modal.addEventListener('click', e => { if (e.target === this.modal) this.closeVideo(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeVideo(); });
  }

  openVideo(url, title) {
    const frame = this.modal.querySelector('#vidFrame');
    const autoUrl = url.includes('?') ? url + '&autoplay=1' : url + '?autoplay=1';
    frame.src = autoUrl;
    this.modal.querySelector('#vidTitle').textContent = title;
    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeVideo() {
    this.modal.querySelector('#vidFrame').src = '';
    this.modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('#imageGalleryGrid')) {
    new ImageGallery('#imageGalleryGrid', '#galleryTabs');
  }
  if (document.querySelector('#videoGalleryGrid')) {
    new VideoGallery('#videoGalleryGrid');
  }
});
