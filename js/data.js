// =============================================
//  SUNRISE ACADEMY – DATA LAYER
//  localStorage-based CRUD for all entities
// =============================================

const DB = {
  // ── Keys ──────────────────────────────────
  KEYS: {
    SETTINGS:  'sa_settings',
    NOTICES:   'sa_notices',
    SLIDER:    'sa_slider',
    GALLERY:   'sa_gallery_images',
    VIDEOS:    'sa_gallery_videos',
    FACULTY:   'sa_faculty',
    RESULTS:   'sa_results',
  },

  // ── Helpers ───────────────────────────────
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)) || null; }
    catch { return null; }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },

  // ── Initialize with seed data ─────────────
  init() {
    if (!this.get(this.KEYS.SETTINGS)) {
      this.set(this.KEYS.SETTINGS, {
        schoolName: 'Sunrise Academy',
        tagline: 'Illuminating Minds, Shaping Futures',
        since: '1985',
        address: '14, Knowledge Park, New Delhi – 110001',
        phone: '+91 11 2345 6789',
        email: 'info@sunriseacademy.edu.in',
        adminPassword: 'admin123',
        primaryColor: '#0D1B3E',
        accentColor: '#F5A623',
      });
    }
    // Migrate existing settings to add color fields
    const s = this.get(this.KEYS.SETTINGS);
    if (s && !s.primaryColor) {
      s.primaryColor = '#0D1B3E';
      s.accentColor  = '#F5A623';
      this.set(this.KEYS.SETTINGS, s);
    }
    if (!this.get(this.KEYS.NOTICES)) {
      this.set(this.KEYS.NOTICES, [
        { id: this.genId(), title: 'Annual Sports Day 2025', content: 'Annual Sports Day will be held on 20th September 2025. All students are requested to participate enthusiastically.', date: '2025-08-01', priority: 'urgent', createdAt: new Date().toISOString() },
        { id: this.genId(), title: 'New Academic Session Begins', content: 'The new academic session 2025-26 commences from 1st July 2025. Fee submission last date is 15th July.', date: '2025-07-25', priority: 'normal', createdAt: new Date().toISOString() },
        { id: this.genId(), title: 'Class X & XII Board Results', content: 'Congratulations! Sunrise Academy achieves 98.7% pass percentage in Board Examinations 2025.', date: '2025-07-10', priority: 'info', createdAt: new Date().toISOString() },
        { id: this.genId(), title: 'Summer Vacation Notice', content: 'School will remain closed for Summer Vacation from 15th May to 30th June 2025.', date: '2025-05-10', priority: 'normal', createdAt: new Date().toISOString() },
        { id: this.genId(), title: 'Parent-Teacher Meeting', content: 'PTM scheduled for 25th August 2025 (Saturday). Attendance of all parents is compulsory.', date: '2025-08-05', priority: 'urgent', createdAt: new Date().toISOString() },
        { id: this.genId(), title: 'Science Exhibition 2025', content: 'Annual Science Exhibition and Project Competition on 10th September 2025. Register with your class teacher.', date: '2025-07-28', priority: 'info', createdAt: new Date().toISOString() },
      ]);
    }
    if (!this.get(this.KEYS.SLIDER)) {
      this.set(this.KEYS.SLIDER, [
        { id: this.genId(), image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&q=80', title: 'Welcome to Sunrise Academy', subtitle: 'Illuminating Minds, Shaping Futures Since 1985' },
        { id: this.genId(), image: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1600&q=80', title: 'Excellence in Education', subtitle: 'State-of-the-art facilities for holistic learning' },
        { id: this.genId(), image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1600&q=80', title: 'Nurturing Future Leaders', subtitle: 'Academic brilliance meets all-round development' },
        { id: this.genId(), image: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=1600&q=80', title: 'Celebrating Achievements', subtitle: '98.7% Board Results | Award-Winning Faculty' },
      ]);
    }
    if (!this.get(this.KEYS.GALLERY)) {
      this.set(this.KEYS.GALLERY, [
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80', caption: 'School Building', category: 'Campus' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&q=80', caption: 'Students in Classroom', category: 'Academics' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80', caption: 'Library', category: 'Facilities' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&q=80', caption: 'Annual Function', category: 'Events' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80', caption: 'Sports Day', category: 'Sports' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80', caption: 'Science Lab', category: 'Facilities' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80', caption: 'Cultural Programme', category: 'Events' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1569949381669-ecf31ae8e613?w=800&q=80', caption: 'Yoga & Wellness', category: 'Sports' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80', caption: 'Computer Lab', category: 'Facilities' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1567168544230-b97b6e38b6e4?w=800&q=80', caption: 'Prize Distribution', category: 'Events' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80', caption: 'Smart Classrooms', category: 'Academics' },
        { id: this.genId(), url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80', caption: 'Campus Grounds', category: 'Campus' },
      ]);
    }
    if (!this.get(this.KEYS.VIDEOS)) {
      this.set(this.KEYS.VIDEOS, [
        { id: this.genId(), embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', title: 'School Annual Day 2025', description: 'Highlights from our Annual Day celebration with cultural performances.', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg' },
        { id: this.genId(), embedUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4', title: 'Sports Day 2025', description: 'Action-packed moments from our Annual Sports Day event.', thumbnail: 'https://img.youtube.com/vi/ScMzIvxBSi4/hqdefault.jpg' },
        { id: this.genId(), embedUrl: 'https://www.youtube.com/embed/L_jWHffIx5E', title: 'School Tour Virtual', description: 'Take a virtual tour of Sunrise Academy campus and facilities.', thumbnail: 'https://img.youtube.com/vi/L_jWHffIx5E/hqdefault.jpg' },
      ]);
    }
    if (!this.get(this.KEYS.FACULTY)) {
      this.set(this.KEYS.FACULTY, [
        { id: this.genId(), name: 'Dr. Rajesh Kumar Sharma', designation: 'Principal', department: 'Administration', qualification: 'Ph.D. (Education), M.Ed., M.A.', experience: '28 Years', photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80', bio: 'Dr. Sharma has dedicated 28 years to transforming education. Under his visionary leadership, Sunrise Academy has achieved national recognition.' },
        { id: this.genId(), name: 'Mrs. Priya Mehta', designation: 'Vice Principal', department: 'Administration', qualification: 'M.Ed., M.Sc. (Mathematics)', experience: '22 Years', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80', bio: 'Mrs. Mehta specialises in curriculum development and student welfare, creating an enriching academic environment.' },
        { id: this.genId(), name: 'Mr. Arun Gupta', designation: 'Senior Teacher', department: 'Science', qualification: 'M.Sc. (Physics), B.Ed.', experience: '18 Years', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80', bio: 'An award-winning physics teacher known for making complex concepts simple and engaging for students.' },
        { id: this.genId(), name: 'Ms. Sunita Verma', designation: 'Senior Teacher', department: 'Mathematics', qualification: 'M.Sc. (Math), M.Ed.', experience: '15 Years', photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80', bio: 'Ms. Verma\'s innovative teaching methods have helped students score consistently high in board examinations.' },
        { id: this.genId(), name: 'Mr. Sanjay Patel', designation: 'PGT', department: 'Commerce', qualification: 'MBA, B.Ed.', experience: '12 Years', photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80', bio: 'Mr. Patel brings real-world business insights to the classroom, preparing students for modern commerce.' },
        { id: this.genId(), name: 'Mrs. Kavitha Rao', designation: 'TGT', department: 'Languages', qualification: 'M.A. (Hindi & English), B.Ed.', experience: '10 Years', photo: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400&q=80', bio: 'A passionate language educator who nurtures creativity through literature, debate, and expression.' },
        { id: this.genId(), name: 'Mr. Deepak Singh', designation: 'PGT', department: 'Social Studies', qualification: 'M.A. (History), B.Ed.', experience: '14 Years', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80', bio: 'Mr. Singh brings history and civics to life through storytelling, debates, and field trips.' },
        { id: this.genId(), name: 'Ms. Anita Joshi', designation: 'TGT', department: 'Science', qualification: 'M.Sc. (Chemistry), B.Ed.', experience: '8 Years', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80', bio: 'Ms. Joshi runs an active science club and has guided students to national-level science competitions.' },
      ]);
    }
    if (!this.get(this.KEYS.RESULTS)) {
      this.set(this.KEYS.RESULTS, [
        {
          id: this.genId(), year: '2024-25', class: 'Class XII',
          passPercentage: 98.7, totalStudents: 156, toppers: [
            { name: 'Ananya Sharma', marks: '497/500', stream: 'Science', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80' },
            { name: 'Rohan Gupta', marks: '493/500', stream: 'Commerce', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80' },
            { name: 'Priya Singh', marks: '490/500', stream: 'Science', photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80' },
          ]
        },
        {
          id: this.genId(), year: '2024-25', class: 'Class X',
          passPercentage: 99.2, totalStudents: 210, toppers: [
            { name: 'Kavya Nair', marks: '499/500', stream: 'All Subjects', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80' },
            { name: 'Arjun Mehta', marks: '498/500', stream: 'All Subjects', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80' },
            { name: 'Sneha Patel', marks: '497/500', stream: 'All Subjects', photo: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=200&q=80' },
          ]
        },
        {
          id: this.genId(), year: '2023-24', class: 'Class XII',
          passPercentage: 97.5, totalStudents: 148, toppers: [
            { name: 'Vikram Das', marks: '496/500', stream: 'Science', photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80' },
            { name: 'Meera Kapoor', marks: '494/500', stream: 'Commerce', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80' },
          ]
        },
        {
          id: this.genId(), year: '2023-24', class: 'Class X',
          passPercentage: 98.9, totalStudents: 198, toppers: [
            { name: 'Riya Sharma', marks: '500/500', stream: 'All Subjects', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80' },
            { name: 'Aditya Kumar', marks: '498/500', stream: 'All Subjects', photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80' },
          ]
        },
      ]);
    }
  },

  // ── Settings ──────────────────────────────
  getSettings() { return this.get(this.KEYS.SETTINGS); },
  saveSettings(data) { this.set(this.KEYS.SETTINGS, data); },

  // ── Notices ───────────────────────────────
  getNotices() { return this.get(this.KEYS.NOTICES) || []; },
  addNotice(data) {
    const notices = this.getNotices();
    const notice = { id: this.genId(), ...data, createdAt: new Date().toISOString() };
    notices.unshift(notice);
    this.set(this.KEYS.NOTICES, notices);
    return notice;
  },
  updateNotice(id, data) {
    const notices = this.getNotices().map(n => n.id === id ? { ...n, ...data } : n);
    this.set(this.KEYS.NOTICES, notices);
  },
  deleteNotice(id) {
    this.set(this.KEYS.NOTICES, this.getNotices().filter(n => n.id !== id));
  },

  // ── Slider ────────────────────────────────
  getSlider() { return this.get(this.KEYS.SLIDER) || []; },
  addSlide(data) {
    const slides = this.getSlider();
    const slide = { id: this.genId(), ...data };
    slides.push(slide);
    this.set(this.KEYS.SLIDER, slides);
    return slide;
  },
  deleteSlide(id) {
    this.set(this.KEYS.SLIDER, this.getSlider().filter(s => s.id !== id));
  },

  // ── Gallery Images ────────────────────────
  getImages() { return this.get(this.KEYS.GALLERY) || []; },
  addImage(data) {
    const images = this.getImages();
    const image = { id: this.genId(), ...data };
    images.unshift(image);
    this.set(this.KEYS.GALLERY, images);
    return image;
  },
  deleteImage(id) {
    this.set(this.KEYS.GALLERY, this.getImages().filter(i => i.id !== id));
  },
  getImageCategories() {
    const cats = [...new Set(this.getImages().map(i => i.category))];
    return ['All', ...cats];
  },

  // ── Videos ───────────────────────────────
  getVideos() { return this.get(this.KEYS.VIDEOS) || []; },
  addVideo(data) {
    const videos = this.getVideos();
    const video = { id: this.genId(), ...data };
    videos.unshift(video);
    this.set(this.KEYS.VIDEOS, videos);
    return video;
  },
  deleteVideo(id) {
    this.set(this.KEYS.VIDEOS, this.getVideos().filter(v => v.id !== id));
  },

  // ── Faculty ───────────────────────────────
  getFaculty() { return this.get(this.KEYS.FACULTY) || []; },
  addFaculty(data) {
    const faculty = this.getFaculty();
    const member = { id: this.genId(), ...data };
    faculty.push(member);
    this.set(this.KEYS.FACULTY, faculty);
    return member;
  },
  updateFaculty(id, data) {
    const faculty = this.getFaculty().map(f => f.id === id ? { ...f, ...data } : f);
    this.set(this.KEYS.FACULTY, faculty);
  },
  deleteFaculty(id) {
    this.set(this.KEYS.FACULTY, this.getFaculty().filter(f => f.id !== id));
  },
  getFacultyDepts() {
    const depts = [...new Set(this.getFaculty().map(f => f.department))];
    return ['All', ...depts];
  },

  // ── Results ───────────────────────────────
  getResults() { return this.get(this.KEYS.RESULTS) || []; },
  addResult(data) {
    const results = this.getResults();
    const result = { id: this.genId(), ...data };
    results.unshift(result);
    this.set(this.KEYS.RESULTS, results);
    return result;
  },
  updateResult(id, data) {
    const results = this.getResults().map(r => r.id === id ? { ...r, ...data } : r);
    this.set(this.KEYS.RESULTS, results);
  },
  deleteResult(id) {
    this.set(this.KEYS.RESULTS, this.getResults().filter(r => r.id !== id));
  },
  getResultYears() {
    return [...new Set(this.getResults().map(r => r.year))].sort().reverse();
  },

  // ── Auth ──────────────────────────────────
  checkAuth() { return sessionStorage.getItem('sa_admin_auth') === 'true'; },
  login(password) {
    const { adminPassword } = this.getSettings();
    if (password === adminPassword) {
      sessionStorage.setItem('sa_admin_auth', 'true');
      return true;
    }
    return false;
  },
  logout() { sessionStorage.removeItem('sa_admin_auth'); },
  requireAuth() {
    if (!this.checkAuth()) {
      window.location.href = 'login.html';
    }
  },
};

// Auto-initialize on load
DB.init();
