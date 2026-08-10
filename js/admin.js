// =============================================
//  SUNRISE ACADEMY – ADMIN PANEL LOGIC
// =============================================

/* ── Auth Guard ───────────────────────────── */
function adminGuard() {
  if (!DB.checkAuth()) {
    window.location.replace('login.html');
  }
}

/* ── Sidebar Toggle (mobile) ──────────────── */
function initAdminSidebar() {
  const toggleBtn = document.querySelector('#sidebarToggle');
  const sidebar   = document.querySelector('.admin-sidebar');
  if (!toggleBtn || !sidebar) return;
  toggleBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
}

/* ── Dashboard Page ───────────────────────── */
function initDashboard() {
  const notices  = DB.getNotices();
  const images   = DB.getImages();
  const videos   = DB.getVideos();
  const faculty  = DB.getFaculty();
  const results  = DB.getResults();

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('dashNotices', notices.length);
  set('dashImages',  images.length);
  set('dashVideos',  videos.length);
  set('dashFaculty', faculty.length);

  // Recent notices table
  const tbody = document.getElementById('recentNotices');
  if (tbody) {
    tbody.innerHTML = notices.slice(0, 5).map(n => `
      <tr>
        <td><strong>${n.title}</strong></td>
        <td><span class="admin-badge admin-badge-${n.priority}">${n.priority}</span></td>
        <td>${formatDate(n.date)}</td>
        <td><a href="notices.html" class="admin-btn admin-btn-sm admin-btn-primary">Manage</a></td>
      </tr>`).join('');
  }
}

/* ── Notices Admin ────────────────────────── */
function initNoticesAdmin() {
  adminGuard();
  renderNoticesTable();
  bindNoticeForm();
}

function renderNoticesTable() {
  const tbody = document.getElementById('noticesTbody');
  if (!tbody) return;
  const notices = DB.getNotices();
  if (!notices.length) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="fas fa-bell-slash"></i><h4>No notices yet</h4></div></td></tr>`;
    return;
  }
  tbody.innerHTML = notices.map(n => `
    <tr>
      <td><strong>${n.title}</strong></td>
      <td style="max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n.content}</td>
      <td><span class="admin-badge admin-badge-${n.priority}">${n.priority}</span></td>
      <td>${n.pdfName ? `<span style="color:#28a745;font-size:0.78rem;"><i class="fas fa-file-pdf"></i> ${n.pdfName}</span>` : '<span style="color:#adb5bd;font-size:0.78rem;">None</span>'}</td>
      <td>${formatDate(n.date)}</td>
      <td>
        <div style="display:flex;gap:8px;">
          <button class="admin-btn admin-btn-sm admin-btn-primary" onclick="editNotice('${n.id}')"><i class="fas fa-edit"></i></button>
          <button class="admin-btn admin-btn-sm admin-btn-danger"  onclick="deleteNotice('${n.id}')"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');
}

function bindNoticeForm() {
  const form    = document.getElementById('noticeForm');
  const pdfInput = document.getElementById('noticePdf');
  if (!form) return;

  // PDF file handler
  if (pdfInput) {
    pdfInput.addEventListener('change', () => {
      const file = pdfInput.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        showToast('PDF must be under 5MB.', 'error');
        pdfInput.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = e => {
        form.dataset.pdfData = e.target.result;
        form.dataset.pdfName = file.name;
        const lbl = document.getElementById('pdfLabel');
        if (lbl) lbl.innerHTML = `<i class="fas fa-check-circle" style="color:#28a745;"></i> ${file.name}`;
      };
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = {
      title:    form.title.value.trim(),
      content:  form.content.value.trim(),
      date:     form.date.value,
      priority: form.priority.value,
      pdfData:  form.dataset.pdfData || null,
      pdfName:  form.dataset.pdfName || null,
    };
    const editId = form.dataset.editId;
    if (editId) {
      DB.updateNotice(editId, data);
      delete form.dataset.editId;
      showToast('Notice updated successfully!');
    } else {
      DB.addNotice(data);
      showToast('Notice added successfully!');
    }
    form.reset();
    delete form.dataset.pdfData;
    delete form.dataset.pdfName;
    const lbl = document.getElementById('pdfLabel');
    if (lbl) lbl.innerHTML = '<i class="fas fa-paperclip"></i> No file chosen';
    document.getElementById('noticeFormTitle').textContent = 'Add Notice';
    document.getElementById('noticeCancelEdit').style.display = 'none';
    renderNoticesTable();
  });

  const cancelBtn = document.getElementById('noticeCancelEdit');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      form.reset();
      delete form.dataset.editId;
      delete form.dataset.pdfData;
      delete form.dataset.pdfName;
      const lbl = document.getElementById('pdfLabel');
      if (lbl) lbl.innerHTML = '<i class="fas fa-paperclip"></i> No file chosen';
      document.getElementById('noticeFormTitle').textContent = 'Add Notice';
      cancelBtn.style.display = 'none';
    });
  }
}

window.editNotice = function(id) {
  const notice = DB.getNotices().find(n => n.id === id);
  if (!notice) return;
  const form = document.getElementById('noticeForm');
  form.title.value    = notice.title;
  form.content.value  = notice.content;
  form.date.value     = notice.date;
  form.priority.value = notice.priority;
  form.dataset.editId = id;
  // Restore PDF info
  if (notice.pdfData) {
    form.dataset.pdfData = notice.pdfData;
    form.dataset.pdfName = notice.pdfName;
    const lbl = document.getElementById('pdfLabel');
    if (lbl) lbl.innerHTML = `<i class="fas fa-check-circle" style="color:#28a745;"></i> ${notice.pdfName} (existing)`;
  }
  document.getElementById('noticeFormTitle').textContent = 'Edit Notice';
  document.getElementById('noticeCancelEdit').style.display = 'inline-flex';
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.deleteNotice = function(id) {
  showConfirm('Delete this notice?', () => {
    DB.deleteNotice(id);
    renderNoticesTable();
    showToast('Notice deleted.', 'error');
  });
};

/* ── Gallery Images Admin ─────────────────── */
function initGalleryImagesAdmin() {
  adminGuard();
  renderImagesGrid();
  bindImageForm();
}

function renderImagesGrid() {
  const grid = document.getElementById('adminImagesGrid');
  if (!grid) return;
  const images = DB.getImages();
  if (!images.length) {
    grid.innerHTML = '<div class="empty-state"><i class="fas fa-images"></i><h4>No images yet</h4></div>';
    return;
  }
  grid.innerHTML = images.map(img => `
    <div class="upload-preview-item" style="aspect-ratio:1;border-radius:12px;overflow:hidden;position:relative;border:2px solid #e9ecef;">
      <img src="${img.url}" alt="${img.caption}" style="width:100%;height:100%;object-fit:cover;">
      <div style="position:absolute;bottom:0;left:0;right:0;background:linear-gradient(to top,rgba(0,0,0,0.8),transparent);padding:10px 8px 8px;">
        <div style="color:#fff;font-size:0.75rem;font-weight:600;line-height:1.2;">${img.caption}</div>
        <div style="color:#F5A623;font-size:0.65rem;">${img.category}</div>
      </div>
      <div class="upload-preview-del" onclick="deleteImage('${img.id}')"><i class="fas fa-times"></i></div>
    </div>`).join('');
}

function bindImageForm() {
  const form    = document.getElementById('imageForm');
  const urlInput= document.getElementById('imgUrl');
  const fileInput= document.getElementById('imgFile');
  const preview = document.getElementById('imgPreviewWrap');
  if (!form) return;

  // File → base64 preview
  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        if (urlInput) urlInput.value = '';
        if (preview) preview.innerHTML = `<img src="${e.target.result}" style="max-height:120px;border-radius:8px;">`;
        form.dataset.base64 = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const url = form.dataset.base64 || (urlInput ? urlInput.value.trim() : '');
    if (!url) { showToast('Please provide an image.', 'error'); return; }
    DB.addImage({
      url,
      caption:  form.caption.value.trim() || 'School Photo',
      category: form.category.value.trim() || 'General',
    });
    form.reset();
    if (preview) preview.innerHTML = '';
    delete form.dataset.base64;
    renderImagesGrid();
    showToast('Image added to gallery!');
  });
}

window.deleteImage = function(id) {
  showConfirm('Remove this image from gallery?', () => {
    DB.deleteImage(id);
    renderImagesGrid();
    showToast('Image removed.', 'error');
  });
};

/* ── Gallery Videos Admin ─────────────────── */
function initGalleryVideosAdmin() {
  adminGuard();
  renderVideosTable();
  bindVideoForm();
}

function renderVideosTable() {
  const tbody = document.getElementById('videosTbody');
  if (!tbody) return;
  const videos = DB.getVideos();
  if (!videos.length) {
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state"><i class="fas fa-video"></i><h4>No videos yet</h4></div></td></tr>`;
    return;
  }
  tbody.innerHTML = videos.map(v => `
    <tr>
      <td><img src="${v.thumbnail || ''}" class="table-img" onerror="this.style.display='none'" alt="thumb"></td>
      <td><strong>${v.title}</strong></td>
      <td style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#6c757d;">${v.description || ''}</td>
      <td><button class="admin-btn admin-btn-sm admin-btn-danger" onclick="deleteVideo('${v.id}')"><i class="fas fa-trash"></i></button></td>
    </tr>`).join('');
}

function bindVideoForm() {
  const form = document.getElementById('videoForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const embedUrl = form.embedUrl.value.trim();
    const videoId  = extractYouTubeId(embedUrl);
    DB.addVideo({
      embedUrl:    videoId ? `https://www.youtube.com/embed/${videoId}` : embedUrl,
      title:       form.title.value.trim(),
      description: form.description.value.trim(),
      thumbnail:   videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '',
    });
    form.reset();
    renderVideosTable();
    showToast('Video added!');
  });
}

function extractYouTubeId(url) {
  const regExp = /(?:v=|\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})/;
  const match  = url.match(regExp);
  return match ? match[1] : null;
}

window.deleteVideo = function(id) {
  showConfirm('Remove this video?', () => {
    DB.deleteVideo(id);
    renderVideosTable();
    showToast('Video removed.', 'error');
  });
};

/* ── Faculty Admin ────────────────────────── */
function initFacultyAdmin() {
  adminGuard();
  renderFacultyTable();
  bindFacultyForm();
}

function renderFacultyTable() {
  const tbody = document.getElementById('facultyTbody');
  if (!tbody) return;
  const faculty = DB.getFaculty();
  if (!faculty.length) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="fas fa-chalkboard-teacher"></i><h4>No faculty yet</h4></div></td></tr>`;
    return;
  }
  tbody.innerHTML = faculty.map(f => `
    <tr>
      <td><img src="${f.photo}" class="table-avatar" alt="${f.name}" onerror="this.src='https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'"></td>
      <td><strong>${f.name}</strong></td>
      <td>${f.designation}</td>
      <td>${f.department}</td>
      <td>${f.experience}</td>
      <td>
        <div style="display:flex;gap:8px;">
          <button class="admin-btn admin-btn-sm admin-btn-primary" onclick="editFaculty('${f.id}')"><i class="fas fa-edit"></i></button>
          <button class="admin-btn admin-btn-sm admin-btn-danger"  onclick="deleteFaculty('${f.id}')"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');
}

function bindFacultyForm() {
  const form     = document.getElementById('facultyForm');
  const fileInput= document.getElementById('facultyPhoto');
  const preview  = document.getElementById('facultyPhotoPreview');
  if (!form) return;

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        form.dataset.photoBase64 = e.target.result;
        if (preview) { preview.src = e.target.result; preview.style.display = 'block'; }
      };
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = {
      name:        form.fname.value.trim(),
      designation: form.designation.value.trim(),
      department:  form.department.value.trim(),
      qualification: form.qualification.value.trim(),
      experience:  form.experience.value.trim(),
      bio:         form.bio.value.trim(),
      photo:       form.dataset.photoBase64 || form.photoUrl.value.trim() || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
    };
    const editId = form.dataset.editId;
    if (editId) {
      DB.updateFaculty(editId, data);
      delete form.dataset.editId;
      showToast('Faculty updated!');
    } else {
      DB.addFaculty(data);
      showToast('Faculty member added!');
    }
    form.reset();
    if (preview) { preview.src = ''; preview.style.display = 'none'; }
    delete form.dataset.photoBase64;
    document.getElementById('facultyFormTitle').textContent = 'Add Faculty Member';
    document.getElementById('facultyCancelEdit').style.display = 'none';
    renderFacultyTable();
  });

  const cancelBtn = document.getElementById('facultyCancelEdit');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      form.reset(); delete form.dataset.editId; delete form.dataset.photoBase64;
      if (preview) { preview.src = ''; preview.style.display = 'none'; }
      document.getElementById('facultyFormTitle').textContent = 'Add Faculty Member';
      cancelBtn.style.display = 'none';
    });
  }
}

window.editFaculty = function(id) {
  const f = DB.getFaculty().find(m => m.id === id);
  if (!f) return;
  const form = document.getElementById('facultyForm');
  form.fname.value        = f.name;
  form.designation.value  = f.designation;
  form.department.value   = f.department;
  form.qualification.value= f.qualification;
  form.experience.value   = f.experience;
  form.bio.value          = f.bio || '';
  form.photoUrl.value     = f.photo;
  form.dataset.editId     = id;
  const preview = document.getElementById('facultyPhotoPreview');
  if (preview) { preview.src = f.photo; preview.style.display = 'block'; }
  document.getElementById('facultyFormTitle').textContent = 'Edit Faculty Member';
  document.getElementById('facultyCancelEdit').style.display = 'inline-flex';
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.deleteFaculty = function(id) {
  showConfirm('Remove this faculty member?', () => {
    DB.deleteFaculty(id);
    renderFacultyTable();
    showToast('Faculty removed.', 'error');
  });
};

/* ── Results Admin ────────────────────────── */
function initResultsAdmin() {
  adminGuard();
  renderResultsTable();
  bindResultForm();
}

function renderResultsTable() {
  const tbody = document.getElementById('resultsTbody');
  if (!tbody) return;
  const results = DB.getResults();
  if (!results.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><i class="fas fa-chart-bar"></i><h4>No results yet</h4></div></td></tr>`;
    return;
  }
  tbody.innerHTML = results.map(r => `
    <tr>
      <td><strong>${r.year}</strong></td>
      <td>${r.class}</td>
      <td>${r.totalStudents}</td>
      <td><span style="font-weight:700;color:#1e7e34;">${r.passPercentage}%</span></td>
      <td><button class="admin-btn admin-btn-sm admin-btn-danger" onclick="deleteResult('${r.id}')"><i class="fas fa-trash"></i></button></td>
    </tr>`).join('');
}

function bindResultForm() {
  const form = document.getElementById('resultForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    DB.addResult({
      year:            form.year.value.trim(),
      class:           form.className.value.trim(),
      totalStudents:   parseInt(form.totalStudents.value) || 0,
      passPercentage:  parseFloat(form.passPercentage.value) || 0,
      toppers: [],
    });
    form.reset();
    renderResultsTable();
    showToast('Result record added!');
  });
}

window.deleteResult = function(id) {
  showConfirm('Delete this result record?', () => {
    DB.deleteResult(id);
    renderResultsTable();
    showToast('Result deleted.', 'error');
  });
};

/* ── Settings Admin ───────────────────────── */
function initSettingsAdmin() {
  adminGuard();
  const form = document.getElementById('settingsForm');
  if (!form) return;
  const s = DB.getSettings();
  form.schoolName.value = s.schoolName;
  form.tagline.value    = s.tagline;
  form.since.value      = s.since;
  form.address.value    = s.address;
  form.phone.value      = s.phone;
  form.email.value      = s.email;

  // Load current colors
  const primaryPicker = document.getElementById('primaryColorPicker');
  const accentPicker  = document.getElementById('accentColorPicker');
  if (primaryPicker) primaryPicker.value = s.primaryColor || '#0D1B3E';
  if (accentPicker)  accentPicker.value  = s.accentColor  || '#F5A623';

  // Live preview on color change
  const applyPreview = () => {
    const p = primaryPicker ? primaryPicker.value : (s.primaryColor || '#0D1B3E');
    const a = accentPicker  ? accentPicker.value  : (s.accentColor  || '#F5A623');
    document.documentElement.style.setProperty('--primary', p);
    document.documentElement.style.setProperty('--accent',  a);
    document.documentElement.style.setProperty('--primary-light', shiftHex(p, 28));
    document.documentElement.style.setProperty('--primary-dark',  shiftHex(p, -30));
    document.documentElement.style.setProperty('--accent-light',  shiftHex(a, 28));
    document.documentElement.style.setProperty('--accent-dark',   shiftHex(a, -28));
    updateColorPreview(p, a);
  };
  if (primaryPicker) primaryPicker.addEventListener('input', applyPreview);
  if (accentPicker)  accentPicker.addEventListener('input', applyPreview);
  updateColorPreview(s.primaryColor || '#0D1B3E', s.accentColor || '#F5A623');

  // Preset themes
  document.querySelectorAll('.color-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.primary;
      const a = btn.dataset.accent;
      if (primaryPicker) primaryPicker.value = p;
      if (accentPicker)  accentPicker.value  = a;
      applyPreview();
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const newPass = form.newPassword.value.trim();
    DB.saveSettings({
      ...s,
      schoolName:   form.schoolName.value.trim(),
      tagline:      form.tagline.value.trim(),
      since:        form.since.value.trim(),
      address:      form.address.value.trim(),
      phone:        form.phone.value.trim(),
      email:        form.email.value.trim(),
      adminPassword: newPass || s.adminPassword,
      primaryColor: primaryPicker ? primaryPicker.value : (s.primaryColor || '#0D1B3E'),
      accentColor:  accentPicker  ? accentPicker.value  : (s.accentColor  || '#F5A623'),
    });
    applySettings();
    showToast('Settings saved! All pages updated.');
  });
}

function updateColorPreview(primary, accent) {
  const preview = document.getElementById('colorPreview');
  if (!preview) return;
  preview.style.background = `linear-gradient(135deg, ${primary} 0%, ${primary} 50%, ${accent} 100%)`;
  const previewText = document.getElementById('colorPreviewText');
  if (previewText) previewText.textContent = `Primary: ${primary}  ·  Accent: ${accent}`;
}

// Make shiftHex available in admin.js context (re-declare)
function shiftHex(hex, amt) {
  const clamp = v => Math.min(255, Math.max(0, v)).toString(16).padStart(2, '0');
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0,2), 16) + amt;
  const g = parseInt(h.slice(2,4), 16) + amt;
  const b = parseInt(h.slice(4,6), 16) + amt;
  return '#' + clamp(r) + clamp(g) + clamp(b);
}
