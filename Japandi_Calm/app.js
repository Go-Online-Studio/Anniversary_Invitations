/* ==========================================================================
   JAPANDI 6TH ANNIVERSARY DIGITAL INVITATION — APPLICATION LOGIC
   Aarav & Meera • Pure Vanilla ES6 JavaScript (No frameworks, no jQuery)
   ========================================================================== */

/* --------------------------------------------------------------------------
   HOST CONFIGURATION — Replace with your own WhatsApp number (with country code, no +)
   -------------------------------------------------------------------------- */
const WHATSAPP_PHONE = '918200482291'; // e.g., '919876543210' for India, '15551234567' for US

/* Media asset paths grouped in one place for effortless customization */
const ASSETS = {
  heroBg: 'images/Sec1.webp',
  introVideo: 'https://res.cloudinary.com/dticzwbrv/video/upload/v1797923755/Gemini_Generated_Video_2937D3a0_iwunbx.mp4',
  bgMusic: 'images/ikoliks_aj-indian-india-hindi-song-music-3922142.mp3',
  gallery: [
    { src: 'images/photo1.webp', caption: 'Moments — In Stillness & Simple Joy' },
    { src: 'images/photo2.webp', caption: 'Moments — Five Peaceful Years Together' },
    { src: 'images/photo3.webp', caption: 'Moments — Our Favorite Chapters' }
  ]
};

/* --------------------------------------------------------------------------
   0. Minimal Preloader (Tracks Critical Assets, Guaranteed Max 3.0s)
   -------------------------------------------------------------------------- */
(function initMinimalLoader() {
  const loader = document.getElementById('minimal-loader');
  const progressBar = document.getElementById('loader-progress-bar');
  if (!loader) return;

  let isDismissed = false;
  let loadedCount = 0;
  const TOTAL_ASSETS = 3; // Strictly: 1. Sec1.webp, 2. Fonts, 3. Intro video readiness

  // Prevent double-counting the same asset
  const markDone = () => {
    loadedCount++;
    const percent = Math.min(Math.round((loadedCount / TOTAL_ASSETS) * 100), 100);
    if (progressBar) {
      progressBar.style.width = `${percent}%`;
    }
    if (loadedCount >= TOTAL_ASSETS) {
      setTimeout(dismissLoader, 160);
    }
  };

  function makeOnce() {
    let called = false;
    return () => {
      if (called) return;
      called = true;
      markDone();
    };
  }

  function dismissLoader() {
    if (isDismissed) return;
    isDismissed = true;
    clearTimeout(maxTimer);
    if (progressBar) {
      progressBar.style.width = '100%';
    }
    loader.classList.add('loader-hidden');
    setTimeout(() => {
      loader.remove();
    }, 550);
  }

  // Guaranteed maximum display time: 3000ms
  const maxTimer = setTimeout(dismissLoader, 3000);

  // Asset 1: First section background (Sec1.webp)
  const doneSec1 = makeOnce();
  const imgSec1 = new Image();
  imgSec1.fetchPriority = 'high';
  imgSec1.onload = imgSec1.onerror = doneSec1;
  imgSec1.src = ASSETS.heroBg;

  // Asset 2: Google Fonts readiness
  const doneFonts = makeOnce();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(doneFonts).catch(doneFonts);
  } else {
    doneFonts();
  }

  // Asset 3: Intro video readiness (loadeddata / canplay / error)
  const doneVideo = makeOnce();
  const videoElem = document.getElementById('intro-video');
  if (videoElem) {
    const sourceElem = videoElem.querySelector('source');
    if (sourceElem && sourceElem.getAttribute('src') !== ASSETS.introVideo) {
      sourceElem.setAttribute('src', ASSETS.introVideo);
      videoElem.load();
    }

    if (videoElem.readyState >= 2) {
      doneVideo();
    } else {
      videoElem.addEventListener('loadeddata', doneVideo, { once: true });
      videoElem.addEventListener('canplay', doneVideo, { once: true });
      videoElem.addEventListener('error', doneVideo, { once: true });
    }
  } else {
    doneVideo();
  }
})();

/* --------------------------------------------------------------------------
   1. Dynamic Viewport Height (--vh) Fix for Mobile Browsers
   -------------------------------------------------------------------------- */
function setActualVh() {
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}
setActualVh();

/* --------------------------------------------------------------------------
   2. Scroll Restoration & Lock Reset on Initial Load
   -------------------------------------------------------------------------- */
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

window.addEventListener('beforeunload', () => window.scrollTo(0, 0));
window.addEventListener('resize', () => {
  setActualVh();
  if (!document.body.classList.contains('unlocked')) {
    window.scrollTo(0, 0);
  }
});
window.addEventListener('orientationchange', () => {
  setTimeout(setActualVh, 200);
  if (!document.body.classList.contains('unlocked')) {
    window.scrollTo(0, 0);
  }
});

/* --------------------------------------------------------------------------
   3. Global State & DOM References
   -------------------------------------------------------------------------- */
let isMusicPlaying = false;
let isAppRevealed = false;
let isCrossfading = false;
let scrollIndicatorDismissed = false;
let introStarted = false;
let isGalleryInitialized = false;
let currentAttendance = 'accept';
const tooltipTimers = {};

const introLayer = document.getElementById('intro-layer');
const introVideo = document.getElementById('intro-video');
const tapScreen = document.getElementById('tap-screen');
const mfab = document.getElementById('mfab');
const scrollInd = document.getElementById('scroll-indicator');
const bgAudio = document.getElementById('bg-music');
const globalCanvas = document.getElementById('global-petals');

// Sync audio source with ASSETS config
if (bgAudio) {
  const audioSrc = bgAudio.querySelector('source');
  if (audioSrc && audioSrc.getAttribute('src') !== ASSETS.bgMusic) {
    audioSrc.setAttribute('src', ASSETS.bgMusic);
  }
}

/* --------------------------------------------------------------------------
   4. Whole-Page Tap-to-Open Overlay + Seamless Mid-Playback Fade
   -------------------------------------------------------------------------- */
function startIntroPlayback() {
  if (introStarted) return;
  introStarted = true;

  // Prime background audio silently for reliable mobile autoplay later
  if (bgAudio) {
    bgAudio.muted = true;
    bgAudio.play()
      .then(() => {
        bgAudio.pause();
        bgAudio.muted = false;
        bgAudio.currentTime = 0;
      })
      .catch(() => {
        bgAudio.muted = false;
      });
  }

  // Turn intro layer transparent immediately so no flash occurs
  if (introLayer) {
    introLayer.classList.add('video-playing');
  }

  // Fade out tap overlay
  if (tapScreen) {
    tapScreen.style.opacity = '0';
    tapScreen.style.pointerEvents = 'none';
    setTimeout(() => {
      tapScreen.classList.add('hidden');
    }, 750);
  }

  if (introVideo) {
    introVideo.classList.add('playing');
    introVideo.muted = false;
    introVideo.volume = 1.0;

    const playPromise = introVideo.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Retry muted if unmuted autoplay is blocked, otherwise reveal app
        introVideo.muted = true;
        introVideo.play().catch(() => revealApp());
      });
    }
  } else {
    revealApp();
  }
}

if (tapScreen) {
  tapScreen.addEventListener('click', startIntroPlayback);
  tapScreen.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startIntroPlayback();
    }
  });
}

if (introVideo) {
  // Prevent unintended pausing before the reveal begins
  introVideo.addEventListener('pause', () => {
    if (!isAppRevealed && !introVideo.ended && introVideo.classList.contains('playing')) {
      introVideo.play().catch(() => {});
    }
  });

  // Critical Crossfade Timing: start 0.95s opacity fade while ~1s remains
  // Do NOT pause the video when the fade begins!
  introVideo.addEventListener('timeupdate', () => {
    if (!introVideo.duration || isCrossfading) return;
    const remaining = introVideo.duration - introVideo.currentTime;
    if (remaining <= 1.0 && introVideo.duration > 1.5) {
      isCrossfading = true;
      revealApp();
    }
  });

  // Fallbacks so the invitation can never get stuck
  introVideo.addEventListener('ended', () => {
    revealApp();
  });

  introVideo.addEventListener('error', () => {
    revealApp();
  });
}

/**
 * Unlocks scrolling, crossfades still-playing video into Section 1,
 * and activates ambient petals, music FAB, scroll cue, and Fancybox.
 */
function revealApp() {
  if (isAppRevealed) return;
  isAppRevealed = true;

  // 1. Trigger 0.95s smooth opacity fade while video keeps playing underneath
  if (introLayer) {
    introLayer.classList.add('fade-out');
    // Pause and hide only after the CSS transition finishes (~1050ms)
    setTimeout(() => {
      if (introVideo) {
        try { introVideo.pause(); } catch (_) {}
      }
      introLayer.classList.add('hidden');
    }, 1050);
  }

  // 2. Enable vertical scrolling & run scroll reveal animations
  document.body.classList.add('unlocked');
  initScrollReveal();

  // 3. After 300ms reveal music FAB, scroll cue, gentle petals, and gallery
  setTimeout(() => {
    if (mfab) mfab.classList.add('visible');
    if (scrollInd && !scrollIndicatorDismissed) {
      scrollInd.classList.add('visible');
    }

    startGlobalAmbient();
    startBgMusic();
    initGalleryFancybox();
  }, 300);
}

/* --------------------------------------------------------------------------
   5. Background Music FAB (Floating Action Button)
   -------------------------------------------------------------------------- */
function startBgMusic() {
  if (!bgAudio) return;
  bgAudio.volume = 0.5;
  bgAudio.play()
    .then(() => {
      isMusicPlaying = true;
      updateFabIcon(true);
    })
    .catch(() => {
      isMusicPlaying = false;
      updateFabIcon(false);
    });
}

function updateFabIcon(isPlaying) {
  const iconOn = document.getElementById('icon-on');
  const iconOff = document.getElementById('icon-off');

  if (mfab) {
    mfab.classList.toggle('playing', isPlaying);
    mfab.setAttribute('aria-pressed', String(isPlaying));
  }
  if (iconOn) iconOn.style.display = isPlaying ? 'block' : 'none';
  if (iconOff) iconOff.style.display = isPlaying ? 'none' : 'block';
}

function toggleMusic() {
  if (!bgAudio) return;
  if (isMusicPlaying) {
    bgAudio.pause();
    isMusicPlaying = false;
    updateFabIcon(false);
  } else {
    bgAudio.play()
      .then(() => {
        isMusicPlaying = true;
        updateFabIcon(true);
      })
      .catch(() => {
        isMusicPlaying = false;
        updateFabIcon(false);
      });
  }
}

if (mfab) {
  mfab.addEventListener('click', toggleMusic);
}

/* --------------------------------------------------------------------------
   6. Scroll Down Indicator & Permanent Fade on Scroll > 60px
   -------------------------------------------------------------------------- */
function scrollToSection(selector) {
  const target = document.querySelector(selector);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

if (scrollInd) {
  scrollInd.addEventListener('click', () => scrollToSection('#sec-quote'));
  scrollInd.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollToSection('#sec-quote');
    }
  });
}

window.addEventListener('scroll', () => {
  if (!scrollInd || scrollIndicatorDismissed) return;
  if (window.scrollY > 60) {
    scrollIndicatorDismissed = true;
    scrollInd.classList.add('hidden-after-scroll');
  }
}, { passive: true });

/* --------------------------------------------------------------------------
   7. Scroll Reveal Animations (IntersectionObserver)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal');
  if (!revealItems.length) return;

  if (reduceMotion) {
    revealItems.forEach(el => el.classList.add('active'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealItems.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   8. Section 3 Gallery: Graceful Photo Fallback, Fancybox 5 & Tap Hint
   -------------------------------------------------------------------------- */
function setupGalleryPlaceholders() {
  document.querySelectorAll('.moment-frame').forEach(frame => {
    const img = frame.querySelector('.moment-photo');
    if (!img) return;

    const markMissing = () => frame.classList.add('photo-missing');
    const markPresent = () => frame.classList.remove('photo-missing');

    img.addEventListener('error', markMissing);
    img.addEventListener('load', markPresent);

    if (img.complete) {
      if (img.naturalWidth === 0) markMissing();
      else markPresent();
    }
  });
}

let hasShownGalleryHint = false;

function dismissGalleryHint() {
  const hint = document.getElementById('gallery-tap-hint');
  if (hint) {
    hint.classList.remove('show');
    hint.classList.add('hidden');
    hasShownGalleryHint = true;
  }
}

function initGalleryFancybox() {
  setupGalleryPlaceholders();
  if (isGalleryInitialized) return;
  isGalleryInitialized = true;

  if (typeof Fancybox !== 'undefined') {
    Fancybox.bind('[data-fancybox="gallery"]', {
      hideScrollbar: false,
      autoFocus: true,
      trapFocus: true,
      placeFocusBack: true,
      wheel: 'slide',
      Thumbs: false,
      Toolbar: {
        display: {
          left: ['infobar'],
          middle: [],
          right: ['iterateZoom', 'close']
        }
      },
      Images: { zoom: true },
      on: {
        reveal: () => dismissGalleryHint()
      }
    });
  }

  const hint = document.getElementById('gallery-tap-hint');
  const gallerySec = document.getElementById('sec-gallery');
  const firstFrame = document.querySelector('.moment-frame-1');

  if (hint) {
    const openGallery = (e) => {
      e.preventDefault();
      e.stopPropagation();
      dismissGalleryHint();
      if (firstFrame && !firstFrame.classList.contains('photo-missing')) {
        firstFrame.click();
      } else if (typeof Fancybox !== 'undefined') {
        Fancybox.show(ASSETS.gallery);
      }
    };

    hint.addEventListener('click', openGallery);
    hint.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        openGallery(e);
      }
    });
  }

  document.querySelectorAll('.moment-frame').forEach(frame => {
    frame.addEventListener('click', dismissGalleryHint);
  });

  // Show hint ONCE per page view when user scrolls into Section 3
  if (gallerySec && hint && !hasShownGalleryHint) {
    const hintObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hasShownGalleryHint) {
          hasShownGalleryHint = true;
          hint.classList.add('show');
          setTimeout(dismissGalleryHint, 5200);
          obs.unobserve(gallerySec);
        }
      });
    }, { threshold: 0.35 });

    hintObserver.observe(gallerySec);
  }
}

/* --------------------------------------------------------------------------
   9. Global Ambient Canvas: Gentle Cream Petals & Soft Sunlit Dust Motes
   -------------------------------------------------------------------------- */
function startGlobalAmbient() {
  if (!globalCanvas) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const ctx = globalCanvas.getContext('2d');
  if (!ctx) return;

  let width = window.innerWidth;
  let height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  globalCanvas.width = width;
  globalCanvas.height = height;

  // Lightweight sunlit dust motes
  const MOTE_COUNT = 16;
  const motes = Array.from({ length: MOTE_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1 + Math.random() * 1.8,
    vy: -0.14 - Math.random() * 0.22,
    vx: (Math.random() - 0.5) * 0.16,
    alpha: 0.18 + Math.random() * 0.26,
    phase: Math.random() * Math.PI * 2
  }));

  // Very gentle slow-drifting warm cream blossom petals
  const petalPalette = [
    'rgba(252, 246, 236, 0.78)',
    'rgba(244, 232, 214, 0.72)',
    'rgba(238, 224, 206, 0.65)'
  ];
  const PETAL_COUNT = Math.min(Math.max(Math.floor(width / 46), 7), 12);

  class BlossomPetal {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -24;
      this.vy = 0.42 + Math.random() * 0.48;
      this.rot = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.014;
      this.flip = Math.random() * Math.PI * 2;
      this.flipSpeed = 0.009 + Math.random() * 0.012;
      this.scale = 0.14 + Math.random() * 0.12;
      this.swaySpeed = 0.008 + Math.random() * 0.01;
      this.swayAmount = 0.35 + Math.random() * 0.55;
      this.swayOffset = Math.random() * Math.PI * 2;
      this.fill = petalPalette[Math.floor(Math.random() * petalPalette.length)];
    }

    update() {
      this.y += this.vy;
      this.x += Math.sin(this.y * this.swaySpeed + this.swayOffset) * this.swayAmount + 0.08;
      this.rot += this.rotSpeed;
      this.flip += this.flipSpeed;

      if (this.x < -28) this.x = width + 20;
      else if (this.x > width + 28) this.x = -20;

      if (this.y > height + 30) {
        this.reset(false);
      }
    }

    draw() {
      let alpha = 1;
      const fadeStart = height * 0.85;
      if (this.y > fadeStart) {
        alpha = Math.max(0, 1 - (this.y - fadeStart) / (height - fadeStart));
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.scale(this.scale * Math.cos(this.flip), this.scale);
      ctx.shadowColor = 'rgba(182, 152, 118, 0.25)';
      ctx.shadowBlur = 4;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-14, -10, -16, -32, 0, -40);
      ctx.bezierCurveTo(16, -32, 14, -10, 0, 0);
      ctx.fillStyle = this.fill;
      ctx.fill();
      ctx.restore();
    }
  }

  const petals = Array.from({ length: PETAL_COUNT }, () => new BlossomPetal());

  function renderAmbient(time) {
    ctx.clearRect(0, 0, width, height);

    // Draw soft sunlit dust motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.y += m.vy;
      m.x += m.vx + Math.sin(time * 0.0007 + m.phase) * 0.1;

      if (m.y < -10) {
        m.y = height + 10;
        m.x = Math.random() * width;
      }
      if (m.x < -10) m.x = width + 10;
      else if (m.x > width + 10) m.x = -10;

      const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0014 + m.phase);
      ctx.fillStyle = `rgba(255, 248, 232, ${m.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw gentle drifting cream petals
    for (let i = 0; i < petals.length; i++) {
      petals[i].update();
      petals[i].draw();
    }

    requestAnimationFrame(renderAmbient);
  }

  requestAnimationFrame(renderAmbient);

  window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    globalCanvas.width = width;
    globalCanvas.height = height;
  });
}

/* --------------------------------------------------------------------------
   10. RSVP Form: Validation, Floating Tooltips, Disabled State & Stepper
   -------------------------------------------------------------------------- */
const rsvpForm = document.getElementById('rsvp-form');
const rsvpNameInput = document.getElementById('rsvp-name');
const rsvpPhoneInput = document.getElementById('rsvp-phone');
const rsvpGuestsInput = document.getElementById('rsvp-guests');
const btnGuestsUp = document.getElementById('btn-guests-up');
const btnGuestsDown = document.getElementById('btn-guests-down');
const guestsRow = document.getElementById('guests-row');
const eventsRow = document.getElementById('events-row');
const chipAccept = document.getElementById('chip-accept');
const chipDecline = document.getElementById('chip-decline');
const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
const eventCheckboxes = document.querySelectorAll('input[name="events_attending"]');

function setFieldValidation(fieldId, status, message = '', showTooltip = true) {
  const capsule = document.getElementById(`capsule-${fieldId}`);
  const tooltip = document.getElementById(`tooltip-${fieldId}`);
  if (!capsule) return;

  if (status === 'valid') {
    capsule.classList.remove('is-invalid');
    capsule.classList.add('is-valid');
    if (tooltip) tooltip.classList.remove('show');
    if (tooltipTimers[fieldId]) clearTimeout(tooltipTimers[fieldId]);
  } else if (status === 'invalid') {
    capsule.classList.remove('is-valid');
    capsule.classList.add('is-invalid');

    // Replay horizontal shake without shifting layout
    capsule.style.animation = 'none';
    void capsule.offsetHeight;
    capsule.style.animation = '';

    if (tooltip && showTooltip) {
      if (message) tooltip.textContent = message;
      tooltip.classList.add('show');
      if (tooltipTimers[fieldId]) clearTimeout(tooltipTimers[fieldId]);
      tooltipTimers[fieldId] = setTimeout(() => {
        tooltip.classList.remove('show');
      }, 4000);
    }
  } else {
    capsule.classList.remove('is-valid', 'is-invalid');
    if (tooltip) tooltip.classList.remove('show');
    if (tooltipTimers[fieldId]) clearTimeout(tooltipTimers[fieldId]);
  }
}

function hideAllTooltips() {
  document.querySelectorAll('.input-tooltip').forEach(tt => tt.classList.remove('show'));
}

function isValidGuestsValue(raw) {
  if (raw === '' || raw === null || raw === undefined) return false;
  const trimmed = String(raw).trim();
  if (!/^\d+$/.test(trimmed)) return false;
  const num = Number(trimmed);
  return Number.isInteger(num) && num >= 1 && num <= 10;
}

function applyAttendanceState(value) {
  currentAttendance = value;
  const isAccepting = value === 'accept';

  if (chipAccept) chipAccept.classList.toggle('active', isAccepting);
  if (chipDecline) chipDecline.classList.toggle('active', !isAccepting);

  // Keep Guests & I'll Join For visible in place; disable when declining
  if (guestsRow) guestsRow.classList.toggle('is-disabled', !isAccepting);
  if (eventsRow) eventsRow.classList.toggle('is-disabled', !isAccepting);

  if (rsvpGuestsInput) rsvpGuestsInput.disabled = !isAccepting;
  if (btnGuestsUp) btnGuestsUp.disabled = !isAccepting;
  if (btnGuestsDown) btnGuestsDown.disabled = !isAccepting;

  eventCheckboxes.forEach(cb => {
    cb.disabled = !isAccepting;
  });

  if (!isAccepting) {
    // Clear validation state & tooltip on #rsvp-guests when declining
    setFieldValidation('rsvp-guests', 'neutral');
  }
}

attendanceRadios.forEach(radio => {
  radio.addEventListener('change', (e) => {
    applyAttendanceState(e.target.value);
  });
});

// Custom up/down stepper buttons for Number of Guests
if (btnGuestsUp && rsvpGuestsInput) {
  btnGuestsUp.addEventListener('click', () => {
    if (rsvpGuestsInput.disabled) return;
    const current = parseInt(rsvpGuestsInput.value, 10);
    const next = Number.isNaN(current) ? 1 : Math.min(10, current + 1);
    rsvpGuestsInput.value = String(next);
    rsvpGuestsInput.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

if (btnGuestsDown && rsvpGuestsInput) {
  btnGuestsDown.addEventListener('click', () => {
    if (rsvpGuestsInput.disabled) return;
    const current = parseInt(rsvpGuestsInput.value, 10);
    const next = Number.isNaN(current) ? 1 : Math.max(1, current - 1);
    rsvpGuestsInput.value = String(next);
    rsvpGuestsInput.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

// Real-time input & blur validation: Name
if (rsvpNameInput) {
  rsvpNameInput.addEventListener('input', () => {
    const val = rsvpNameInput.value.trim();
    if (val.length >= 2) {
      setFieldValidation('rsvp-name', 'valid');
    } else if (val.length === 0) {
      setFieldValidation('rsvp-name', 'neutral');
    } else {
      const tt = document.getElementById('tooltip-rsvp-name');
      if (tt) tt.classList.remove('show');
    }
  });

  rsvpNameInput.addEventListener('blur', () => {
    const val = rsvpNameInput.value.trim();
    if (val.length >= 2) {
      setFieldValidation('rsvp-name', 'valid');
    } else if (val.length > 0) {
      setFieldValidation('rsvp-name', 'invalid', 'Please enter your full name (at least 2 characters).', true);
    }
  });
}

// Real-time input & blur validation: Phone Number
if (rsvpPhoneInput) {
  rsvpPhoneInput.addEventListener('input', () => {
    const digits = rsvpPhoneInput.value.replace(/\D/g, '');
    if (digits.length >= 7) {
      setFieldValidation('rsvp-phone', 'valid');
    } else if (rsvpPhoneInput.value.trim().length === 0) {
      setFieldValidation('rsvp-phone', 'neutral');
    } else {
      const tt = document.getElementById('tooltip-rsvp-phone');
      if (tt) tt.classList.remove('show');
    }
  });

  rsvpPhoneInput.addEventListener('blur', () => {
    const digits = rsvpPhoneInput.value.replace(/\D/g, '');
    if (digits.length >= 7) {
      setFieldValidation('rsvp-phone', 'valid');
    } else if (rsvpPhoneInput.value.trim().length > 0) {
      setFieldValidation('rsvp-phone', 'invalid', 'Please enter a valid phone number (7+ digits).', true);
    }
  });
}

// Real-time input & blur validation: Number of Guests
if (rsvpGuestsInput) {
  rsvpGuestsInput.addEventListener('input', () => {
    if (currentAttendance !== 'accept') return;
    const raw = rsvpGuestsInput.value;
    if (isValidGuestsValue(raw)) {
      setFieldValidation('rsvp-guests', 'valid');
    } else if (raw === '') {
      setFieldValidation('rsvp-guests', 'neutral');
    } else {
      const tt = document.getElementById('tooltip-rsvp-guests');
      if (tt) tt.classList.remove('show');
    }
  });

  rsvpGuestsInput.addEventListener('blur', () => {
    if (currentAttendance !== 'accept') return;
    if (isValidGuestsValue(rsvpGuestsInput.value)) {
      setFieldValidation('rsvp-guests', 'valid');
    } else {
      setFieldValidation('rsvp-guests', 'invalid', 'Please enter a whole number from 1 to 10.', true);
    }
  });
}

/* --------------------------------------------------------------------------
   11. WhatsApp Prefilled RSVP Submission & Clean Form Reset
   -------------------------------------------------------------------------- */
function handleRSVPSubmit(e) {
  if (e) e.preventDefault();
  hideAllTooltips();

  const name = rsvpNameInput ? rsvpNameInput.value.trim() : '';
  const phone = rsvpPhoneInput ? rsvpPhoneInput.value.trim() : '';
  const phoneDigits = phone.replace(/\D/g, '');
  const isAttending = currentAttendance === 'accept';
  const guestsRaw = rsvpGuestsInput ? rsvpGuestsInput.value.trim() : '';

  let firstInvalid = null;

  // 1. Validate Name
  if (name.length < 2) {
    setFieldValidation('rsvp-name', 'invalid', 'Please enter your full name (at least 2 characters).', !firstInvalid);
    firstInvalid = firstInvalid || rsvpNameInput;
  } else {
    setFieldValidation('rsvp-name', 'valid');
  }

  // 2. Validate Phone
  if (phoneDigits.length < 7) {
    setFieldValidation('rsvp-phone', 'invalid', 'Please enter a valid phone number (7+ digits).', !firstInvalid);
    firstInvalid = firstInvalid || rsvpPhoneInput;
  } else {
    setFieldValidation('rsvp-phone', 'valid');
  }

  // 3. Validate Number of Guests (only when Joyfully Accept is selected)
  if (isAttending) {
    if (!isValidGuestsValue(guestsRaw)) {
      setFieldValidation('rsvp-guests', 'invalid', 'Please enter a whole number from 1 to 10.', !firstInvalid);
      firstInvalid = firstInvalid || rsvpGuestsInput;
    } else {
      setFieldValidation('rsvp-guests', 'valid');
    }
  } else {
    setFieldValidation('rsvp-guests', 'neutral');
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // Collect selected events when attending
  const selectedEvents = isAttending
    ? Array.from(document.querySelectorAll('input[name="events_attending"]:checked'))
        .map(cb => cb.value)
        .join(', ') || 'All Celebrations'
    : '';

  const divider = '━━━━━━━━━━━━━━━━━━━━━━';
  let msg = '';
  msg += `5th Anniversary Celebration — RSVP\n`;
  msg += `${divider}\n\n`;
  msg += `Guest Name: ${name}\n`;
  msg += `Phone: ${phone}\n`;
  msg += `Attendance: ${isAttending ? 'Joyfully Accept' : 'Regretfully Decline'}\n`;

  if (isAttending) {
    msg += `Number of Guests: ${guestsRaw}\n`;
    msg += `Joining For: ${selectedEvents}\n`;
  }

  msg += `\n${divider}\n`;
  msg += `Riya & Kabir — Five Years of Quiet Love`;

  // Device-aware WhatsApp routing
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const waBase = isMobile ? 'https://api.whatsapp.com/send' : 'https://web.whatsapp.com/send';
  const waUrl = `${waBase}?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(msg)}`;

  window.open(waUrl, '_blank', 'noopener,noreferrer');

  // Reset form and restore defaults
  if (rsvpNameInput) rsvpNameInput.value = '';
  if (rsvpPhoneInput) rsvpPhoneInput.value = '';
  if (rsvpGuestsInput) rsvpGuestsInput.value = '2';

  setFieldValidation('rsvp-name', 'neutral');
  setFieldValidation('rsvp-phone', 'neutral');
  setFieldValidation('rsvp-guests', 'neutral');

  const acceptRadio = document.querySelector('input[name="attendance"][value="accept"]');
  if (acceptRadio) acceptRadio.checked = true;
  applyAttendanceState('accept');

  eventCheckboxes.forEach(cb => {
    cb.checked = true;
  });
}

if (rsvpForm) {
  rsvpForm.addEventListener('submit', handleRSVPSubmit);
}

/* --------------------------------------------------------------------------
   12. Initial Ready Setup
   -------------------------------------------------------------------------- */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupGalleryPlaceholders);
} else {
  setupGalleryPlaceholders();
}
