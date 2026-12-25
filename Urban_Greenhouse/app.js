/* ==========================================================================
   URBAN GREENHOUSE 6TH ANNIVERSARY INVITATION — APPLICATION LOGIC
   Aarav & Meera • Pure Vanilla ES6 JavaScript (No frameworks, no jQuery)
   ========================================================================== */

/* --------------------------------------------------------------------------
   HOST CONFIGURATION — WhatsApp number (with country code, no +)
   -------------------------------------------------------------------------- */
const WHATSAPP_PHONE = '918200482291';

/* Media asset paths (kept in one place for quick customization) */
const ASSETS = {
  heroBg: 'images/Sec1.webp',
  introVideo: 'images/Dummy.mp4',
  bgMusic: 'images/Saffron_Sunlight_Ritual.mp3',
  gallery: [
    { src: 'images/photo1.webp', caption: 'Blooming Moments — Sunlight & Laughter Through Six Years' },
    { src: 'images/photo2.webp', caption: 'Blooming Moments — Every Season Brighter With You' },
    { src: 'images/photo3.webp', caption: 'Blooming Moments — Growing Roots, Chasing Light' },
    { src: 'images/photo4.webp', caption: 'Blooming Moments — Six Years, Still Growing' }
  ]
};

/**
 * Generates an inline SVG data-URI fallback card so missing gallery photos
 * still open cleanly inside Fancybox 5 without broken-image errors.
 */
function buildPlaceholderDataUri(label, caption) {
  const safeLabel = String(label || 'photo.webp').replace(/[<>&"]/g, '');
  const safeCaption = String(caption || 'Add your photo to images/').replace(/[<>&"]/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f7f2e7"/>
          <stop offset="58%" stop-color="#ebe4d5"/>
          <stop offset="100%" stop-color="#d8dfd2"/>
        </linearGradient>
      </defs>
      <rect width="900" height="900" fill="url(#bg)"/>
      <circle cx="670" cy="230" r="88" fill="#f0c49e" opacity="0.82"/>
      <path d="M0 640 Q250 420 530 600 T900 520 L900 900 L0 900 Z" fill="#6f846b" opacity="0.45"/>
      <path d="M0 740 Q320 580 650 710 T900 660 L900 900 L0 900 Z" fill="#2c4a32" opacity="0.52"/>
      <rect x="260" y="370" width="380" height="140" rx="70" fill="rgba(255,251,242,0.86)" stroke="#233b28" stroke-opacity="0.22" stroke-width="3"/>
      <text x="450" y="432" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="30" font-weight="700" fill="#233b28">${safeLabel}</text>
      <text x="450" y="474" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="26" fill="#5a665c">${safeCaption}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* --------------------------------------------------------------------------
   0. Minimal Botanical Preloader (Tracks 3 Critical Assets, Max 3.0s)
      1. Sec1.webp  2. Google Fonts  3. Intro Video Readiness
   -------------------------------------------------------------------------- */
(function initMinimalLoader() {
  const loader = document.getElementById('minimal-loader');
  const progressBar = document.getElementById('loader-progress-bar');
  if (!loader) return;

  let isDismissed = false;
  let loadedCount = 0;
  const TOTAL_ASSETS = 3;

  function updateProgress() {
    loadedCount++;
    const percent = Math.min(Math.round((loadedCount / TOTAL_ASSETS) * 100), 100);
    if (progressBar) {
      progressBar.style.width = `${percent}%`;
    }
    if (loadedCount >= TOTAL_ASSETS) {
      setTimeout(dismissLoader, 160);
    }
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

  // Asset 1: Hero Section Background (images/Sec1.webp)
  const imgSec1 = new Image();
  imgSec1.onload = imgSec1.onerror = updateProgress;
  imgSec1.src = ASSETS.heroBg;

  // Asset 2: Google Fonts readiness
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateProgress).catch(updateProgress);
  } else {
    updateProgress();
  }

  // Asset 3: Intro Video readiness (images/Dummy.mp4)
  const videoElem = document.getElementById('intro-video');
  if (videoElem) {
    if (videoElem.readyState >= 2) {
      updateProgress();
    } else {
      const onVideoReady = () => {
        videoElem.removeEventListener('loadeddata', onVideoReady);
        videoElem.removeEventListener('canplay', onVideoReady);
        videoElem.removeEventListener('error', onVideoReady);
        updateProgress();
      };
      videoElem.addEventListener('loadeddata', onVideoReady, { once: true });
      videoElem.addEventListener('canplay', onVideoReady, { once: true });
      videoElem.addEventListener('error', onVideoReady, { once: true });
    }
  } else {
    updateProgress();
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

/* --------------------------------------------------------------------------
   4. Whole-Page Tap-to-Open Overlay + Seamless Mid-Playback Fade
   -------------------------------------------------------------------------- */
function startIntroPlayback() {
  if (introStarted) return;
  introStarted = true;

  // Prime background music silently for reliable mobile autoplay after intro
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

  // Transparent intro backdrop immediately to prevent flash before reveal
  if (introLayer) {
    introLayer.classList.add('video-playing');
  }

  // Fade out tap-to-open screen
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
        // Fallback to muted playback if browser blocks unmuted autoplay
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
  // Keep video running until reveal begins
  introVideo.addEventListener('pause', () => {
    if (!isAppRevealed && !introVideo.ended && introVideo.classList.contains('playing')) {
      introVideo.play().catch(() => {});
    }
  });

  // Critical Crossfade Timing: start fade when <= 1.0s remains
  // Do NOT pause the video when the fade begins!
  introVideo.addEventListener('timeupdate', () => {
    if (!introVideo.duration || isCrossfading) return;
    const remaining = introVideo.duration - introVideo.currentTime;
    if (remaining <= 1.0 && introVideo.duration > 1.5) {
      isCrossfading = true;
      revealApp();
    }
  });

  // Safety fallbacks so the invitation can never hang (e.g. short Dummy.mp4)
  introVideo.addEventListener('ended', () => {
    revealApp();
  });

  introVideo.addEventListener('error', () => {
    revealApp();
  });
}

/**
 * Unlocks scrolling, crossfades still-playing intro video into Section 1,
 * reveals music FAB, scroll indicator, ambient canvas, and gallery lightbox.
 */
function revealApp() {
  if (isAppRevealed) return;
  isAppRevealed = true;

  // 1. Trigger 0.95s opacity fade-out while video keeps playing underneath
  if (introLayer) {
    introLayer.classList.add('fade-out');
    // Only pause and hide after the CSS transition finishes (~1050ms)
    setTimeout(() => {
      if (introVideo) {
        try { introVideo.pause(); } catch (_) {}
      }
      introLayer.classList.add('hidden');
    }, 1050);
  }

  // 2. Unlock scrolling & initialize scroll reveals
  document.body.classList.add('unlocked');
  initScrollReveal();

  // 3. Reveal Music FAB, Scroll Indicator, Ambient Canvas, Audio & Gallery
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
   6. Scroll Down Indicator (Permanent Fade Once window.scrollY > 60)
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
   7. Scroll Reveal Animations (IntersectionObserver + CSS `translate`)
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
    rootMargin: '0px 0px -36px 0px'
  });

  revealItems.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   8. Section 3 Gallery: Graceful Photo Fallback, Fancybox 5 & Tap Hint
   -------------------------------------------------------------------------- */
function setupGalleryPlaceholders() {
  document.querySelectorAll('.moment-frame').forEach((frame, index) => {
    const img = frame.querySelector('.moment-photo');
    if (!img) return;

    const item = ASSETS.gallery[index];
    const originalSrc = item ? item.src : img.getAttribute('src');

    const markMissing = () => {
      frame.classList.add('photo-missing');
      // Swap lightbox href to inline SVG botanical preview so Fancybox never errors
      frame.setAttribute(
        'href',
        buildPlaceholderDataUri(`photo${index + 1}.webp`, 'Place image inside images/')
      );
    };

    const markPresent = () => {
      frame.classList.remove('photo-missing');
      frame.setAttribute('href', originalSrc);
    };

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

// Helper for re-showing the one-time "Tap to open" hint while testing
window.resetGalleryHint = function () {
  hasShownGalleryHint = false;
  const hint = document.getElementById('gallery-tap-hint');
  if (hint) {
    hint.classList.remove('hidden');
    hint.classList.add('show');
  }
};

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
      if (firstFrame) {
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

  // Show hint ONCE per page view when Section 3 scrolls into view
  if (gallerySec && hint && !hasShownGalleryHint) {
    const hintObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hasShownGalleryHint) {
          hasShownGalleryHint = true;
          hint.classList.add('show');
          setTimeout(dismissGalleryHint, 5500);
          obs.unobserve(gallerySec);
        }
      });
    }, { threshold: 0.35 });

    hintObserver.observe(gallerySec);
  }
}

/* --------------------------------------------------------------------------
   9. Global Ambient Canvas: Sunlit Dust Motes & Soft Botanical Leaves
      Respects prefers-reduced-motion.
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

  // Sunlit floating dust motes
  const MOTE_COUNT = Math.min(Math.max(Math.floor(width / 26), 18), 36);
  const motes = Array.from({ length: MOTE_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1 + Math.random() * 2.1,
    vx: (Math.random() - 0.5) * 0.22,
    vy: -0.18 - Math.random() * 0.32,
    alpha: 0.22 + Math.random() * 0.38,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() > 0.35 ? '255, 246, 224' : '240, 196, 158'
  }));

  // Soft drifting botanical leaves & warm blossom petals
  const leafPalette = [
    'rgba(78, 114, 78, 0.52)',
    'rgba(104, 140, 92, 0.48)',
    'rgba(229, 169, 124, 0.48)',
    'rgba(240, 196, 158, 0.44)'
  ];
  const LEAF_COUNT = Math.min(Math.max(Math.floor(width / 42), 8), 16);

  class BotanicalLeaf {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -28;
      this.vy = 0.45 + Math.random() * 0.65;
      this.rot = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.018;
      this.flip = Math.random() * Math.PI * 2;
      this.flipSpeed = 0.012 + Math.random() * 0.018;
      this.size = 7 + Math.random() * 8;
      this.swaySpeed = 0.008 + Math.random() * 0.012;
      this.swayAmp = 0.45 + Math.random() * 0.85;
      this.swayOffset = Math.random() * Math.PI * 2;
      this.fill = leafPalette[Math.floor(Math.random() * leafPalette.length)];
    }

    update() {
      this.y += this.vy;
      this.x += Math.sin(this.y * this.swaySpeed + this.swayOffset) * this.swayAmp;
      this.rot += this.rotSpeed;
      this.flip += this.flipSpeed;

      if (this.x < -30) this.x = width + 24;
      else if (this.x > width + 30) this.x = -24;

      if (this.y > height + 32) {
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
      ctx.scale(Math.cos(this.flip) * 0.9 + 0.15, 1);

      // Delicate tapered greenhouse leaf shape
      ctx.beginPath();
      ctx.moveTo(0, -this.size);
      ctx.quadraticCurveTo(this.size * 0.72, -this.size * 0.2, 0, this.size);
      ctx.quadraticCurveTo(-this.size * 0.72, -this.size * 0.2, 0, -this.size);
      ctx.fillStyle = this.fill;
      ctx.fill();

      // Subtle center vein
      ctx.beginPath();
      ctx.moveTo(0, -this.size * 0.72);
      ctx.lineTo(0, this.size * 0.72);
      ctx.strokeStyle = 'rgba(255, 251, 242, 0.35)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      ctx.restore();
    }
  }

  const leaves = Array.from({ length: LEAF_COUNT }, () => new BotanicalLeaf());
  let tick = 0;

  function renderAmbient() {
    tick += 0.025;
    ctx.clearRect(0, 0, width, height);

    // Draw warm sunlit dust motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx + Math.sin(tick + m.phase) * 0.18;
      m.y += m.vy;

      if (m.y < -10) {
        m.y = height + 10;
        m.x = Math.random() * width;
      }
      if (m.x < -10) m.x = width + 10;
      else if (m.x > width + 10) m.x = -10;

      const shimmer = 0.65 + 0.35 * Math.sin(tick * 1.4 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${m.color}, ${(m.alpha * shimmer).toFixed(3)})`;
      ctx.fill();
    }

    // Draw drifting botanical leaves
    for (let i = 0; i < leaves.length; i++) {
      leaves[i].update();
      leaves[i].draw();
    }

    requestAnimationFrame(renderAmbient);
  }

  renderAmbient();

  window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    globalCanvas.width = width;
    globalCanvas.height = height;
  });
}

/* --------------------------------------------------------------------------
   10. RSVP Form: Pure Vanilla Validation, Floating Tooltips & Disabled State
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

    // Replay horizontal shake without causing layout shift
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

  // Keep Guests & I'll Join For rows visible in place; mute/disable when declining
  if (guestsRow) guestsRow.classList.toggle('is-disabled', !isAccepting);
  if (eventsRow) eventsRow.classList.toggle('is-disabled', !isAccepting);

  if (rsvpGuestsInput) rsvpGuestsInput.disabled = !isAccepting;
  if (btnGuestsUp) btnGuestsUp.disabled = !isAccepting;
  if (btnGuestsDown) btnGuestsDown.disabled = !isAccepting;

  eventCheckboxes.forEach(cb => {
    cb.disabled = !isAccepting;
  });

  if (!isAccepting) {
    setFieldValidation('rsvp-guests', 'neutral');
  }
}

attendanceRadios.forEach(radio => {
  radio.addEventListener('change', (e) => {
    applyAttendanceState(e.target.value);
  });
});

// Custom stepper arrows for Number of Guests (1–10)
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

// Real-time & blur validation: Name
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
      setFieldValidation('rsvp-name', 'invalid', 'Enter 2+ characters', true);
    }
  });
}

// Real-time & blur validation: Phone Number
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
      setFieldValidation('rsvp-phone', 'invalid', 'Enter 7+ phone digits', true);
    }
  });
}

// Real-time & blur validation: Number of Guests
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
      setFieldValidation('rsvp-guests', 'invalid', 'Whole number: 1–10', true);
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
    setFieldValidation('rsvp-name', 'invalid', 'Enter 2+ characters', !firstInvalid);
    firstInvalid = firstInvalid || rsvpNameInput;
  } else {
    setFieldValidation('rsvp-name', 'valid');
  }

  // 2. Validate Phone
  if (phoneDigits.length < 7) {
    setFieldValidation('rsvp-phone', 'invalid', 'Enter 7+ phone digits', !firstInvalid);
    firstInvalid = firstInvalid || rsvpPhoneInput;
  } else {
    setFieldValidation('rsvp-phone', 'valid');
  }

  // 3. Validate Number of Guests (skipped when Regretfully Decline is selected)
  if (isAttending) {
    if (!isValidGuestsValue(guestsRaw)) {
      setFieldValidation('rsvp-guests', 'invalid', 'Whole number: 1–10', !firstInvalid);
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

  const selectedEvents = isAttending
    ? Array.from(document.querySelectorAll('input[name="events_attending"]:checked'))
        .map(cb => cb.value)
        .join(', ') || 'All Celebrations'
    : '';

  const divider = '━━━━━━━━━━━━━━━━━━━━━━';
  let msg = '';
  msg += `🌿 *6th ANNIVERSARY — RSVP* 🌿\n`;
  msg += `${divider}\n\n`;
  msg += `👤 *Guest Name:* ${name}\n`;
  msg += `📱 *Phone:* ${phone}\n`;
  msg += `💌 *Attendance:* ${isAttending ? 'Joyfully Accept ✨' : 'Regretfully Decline'}\n`;

  if (isAttending) {
    msg += `👥 *Number of Guests:* ${guestsRaw}\n`;
    msg += `🥂 *Joining For:* ${selectedEvents}\n`;
  }

  msg += `\n${divider}\n`;
  msg += `_Aarav & Meera • Six Years, Still Growing_`;

  // Device-aware WhatsApp routing
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const waBase = isMobile ? 'https://api.whatsapp.com/send' : 'https://web.whatsapp.com/send';
  const waUrl = `${waBase}?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(msg)}`;

  window.open(waUrl, '_blank', 'noopener,noreferrer');

  // Reset form fields, validation states & defaults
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
