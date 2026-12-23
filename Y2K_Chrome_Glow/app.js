/* ==========================================================================
   HOLOGRAPHIC Y2K LIQUID CHROME 2ND ANNIVERSARY INVITATION — APP LOGIC
   Rohan & Kavya • Pure Vanilla ES6 JavaScript (No frameworks, no jQuery)
   ========================================================================== */

/* --------------------------------------------------------------------------
   HOST CONFIGURATION — Replace with your own WhatsApp number (country code, no +)
   -------------------------------------------------------------------------- */
const WHATSAPP_PHONE = '918200482291'; // e.g., '919876543210' for India, '15551234567' for US

/* Root images/ asset paths (no external/missing textures or Cloudinary URLs) */
const ASSETS = {
  heroBg: 'images/Sec1.webp',
  quoteBg: 'images/Sec2.webp',
  introVideo: 'https://res.cloudinary.com/dticzwbrv/video/upload/v1798024877/Chrome_heart_and_butterflies_ani__dfae1884_ljyjec.mp4',
  gallery: [
    { src: 'images/photo1.webp', caption: 'Fave Pics — 2 Years of Sparkle & Laughter' },
    { src: 'images/photo2.webp', caption: 'Fave Pics — My Best Plot Twist & Forever Plus-One' },
    { src: 'images/photo3.webp', caption: 'Fave Pics — Two Years of Us. Still Iconic.' }
  ]
};

/* --------------------------------------------------------------------------
   0. Minimal Holographic Preloader (Tracks 4 Real Assets, Max 3.0s)
   -------------------------------------------------------------------------- */
(function initMinimalLoader() {
  const loader = document.getElementById('minimal-loader');
  const progressBar = document.getElementById('loader-progress-bar');
  if (!loader) return;

  let isDismissed = false;
  let loadedCount = 0;
  const TOTAL_ASSETS = 3; // 1. Sec1.webp, 2. Google Fonts, 3. Intro video readiness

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

  // Asset 1: Hero Section Background (Sec1.webp)
  const imgSec1 = new Image();
  imgSec1.onload = imgSec1.onerror = updateProgress;
  imgSec1.src = ASSETS.heroBg;

  // Asset 2: Google Fonts readiness
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateProgress).catch(updateProgress);
  } else {
    updateProgress();
  }

  // Asset 3: Intro Video readiness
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
let ambientRafId = null;
const tooltipTimers = {};

const introLayer = document.getElementById('intro-layer');
const introVideo = document.getElementById('intro-video');
const tapScreen = document.getElementById('tap-screen');
const mfab = document.getElementById('mfab');
const scrollInd = document.getElementById('scroll-indicator');
const bgAudio = document.getElementById('bg-music');
const globalCanvas = document.getElementById('global-ambient');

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

  function hideTapOverlay() {
    if (!tapScreen || tapScreen.classList.contains('hidden')) return;
    tapScreen.style.opacity = '0';
    tapScreen.style.pointerEvents = 'none';
    setTimeout(() => {
      tapScreen.classList.add('hidden');
    }, 750);
  }

  if (introVideo) {
    // Keep #intro-layer opaque and #tap-screen visible until video actually plays
    introVideo.classList.add('playing');
    introVideo.muted = false;
    introVideo.volume = 1.0;

    const onFirstFrame = () => {
      if (introLayer) introLayer.classList.add('video-playing');
      hideTapOverlay();
    };
    introVideo.addEventListener('playing', onFirstFrame, { once: true });

    const playPromise = introVideo.play();
    if (playPromise !== undefined) {
      playPromise
        .then(onFirstFrame)
        .catch(() => {
          // Fallback to muted playback if unmuted autoplay is blocked
          introVideo.muted = true;
          introVideo.play()
            .then(onFirstFrame)
            .catch(() => revealApp());
        });
    } else {
      onFirstFrame();
    }
  } else {
    hideTapOverlay();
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
  // Prevent unintended pause before reveal begins
  introVideo.addEventListener('pause', () => {
    if (!isAppRevealed && !introVideo.ended && introVideo.classList.contains('playing')) {
      introVideo.play().catch(() => {});
    }
  });

  // Critical Crossfade Timing: start fading while <= 1.0s remains
  // Do NOT pause the video when the fade begins!
  introVideo.addEventListener('timeupdate', () => {
    if (!introVideo.duration || isCrossfading) return;
    const remaining = introVideo.duration - introVideo.currentTime;
    if (remaining <= 1.0 && introVideo.duration > 1.5) {
      isCrossfading = true;
      revealApp();
    }
  });

  // Guaranteed fallbacks so the invitation can never hang
  introVideo.addEventListener('ended', () => {
    revealApp();
  });

  introVideo.addEventListener('error', () => {
    revealApp();
  });
}

/**
 * Unlocks scrolling, crossfades still-playing video into Section 1,
 * and activates ambient canvas, music FAB, scroll cue, and Fancybox.
 */
function revealApp() {
  if (isAppRevealed) return;
  isAppRevealed = true;

  // 1. Trigger 0.95s smooth opacity fade while video keeps playing underneath
  if (introLayer) {
    introLayer.classList.add('fade-out');
    // Only pause and hide after the CSS fade completes (1050ms)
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

  // 3. After 300ms reveal ambient canvas, music FAB, scroll cue & gallery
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
   5. Floating Holographic Music Action Button (#mfab)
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
   6. Scroll Down Indicator & Permanent Hide on Scroll > 60px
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
   7. Scroll Reveal Animations (Elastic Pearl Reveal + Staged Sections)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal, #quote-stage, #timeline-stage');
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
    threshold: 0.14,
    rootMargin: '0px 0px -36px 0px'
  });

  revealItems.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   8. Section 3 Gallery: Holographic Placeholder Fallback, Fancybox 5 & Hint
   -------------------------------------------------------------------------- */
function setupGalleryPlaceholders() {
  document.querySelectorAll('.polaroid-frame').forEach(frame => {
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

// Helper for testing the one-time "Tap to open" hint again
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
  const firstFrame = document.querySelector('.polaroid-1');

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

  document.querySelectorAll('.polaroid-frame').forEach(frame => {
    frame.addEventListener('click', dismissGalleryHint);
  });

  // Show hint ONCE per page view when scrolling to Section 3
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
   9. Y2K Holographic Global Ambient Canvas (#global-ambient)
      - Chromium 4-Point Sparkle Stars with dynamic metallic gradients & glint
      - Iridescent Holographic 3D-Flipping Petals with bottom fade-out
      - Sparse Micro Pearl Bokeh Glints
   -------------------------------------------------------------------------- */
function startGlobalAmbient() {
  if (!globalCanvas || ambientRafId !== null) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const ctx = globalCanvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    globalCanvas.width = Math.floor(width * dpr);
    globalCanvas.height = Math.floor(height * dpr);
    globalCanvas.style.width = `${width}px`;
    globalCanvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  // Subtle, airy particle counts so stars never clutter cards
  const STAR_COUNT = Math.min(Math.max(Math.floor(width / 82), 6), 10);
  const PETAL_COUNT = Math.min(Math.max(Math.floor(width / 74), 5), 8);
  const BOKEH_COUNT = Math.min(Math.max(Math.floor(width / 96), 5), 9);

  const midHues = [
    'rgba(165, 220, 255, 0.9)', // sky blue
    'rgba(215, 180, 255, 0.9)', // lilac
    'rgba(255, 179, 236, 0.9)'  // bubblegum pink
  ];

  // 1) Delicate Chromium 4-Point Sparkle Stars (tiny & airy)
  class ChromeSparkleStar {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      // Gently favor outer margins so center cards stay crisp & readable
      const onLeft = Math.random() < 0.5;
      const sideBias = Math.random() < 0.65;
      if (sideBias) {
        this.x = onLeft
          ? Math.random() * (width * 0.24)
          : width - Math.random() * (width * 0.24);
      } else {
        this.x = Math.random() * width;
      }
      this.y = initial ? Math.random() * height : -16;
      this.size = 2.4 + Math.random() * 3.6;
      this.vy = 0.22 + Math.random() * 0.36;
      this.vx = -0.09 + Math.random() * 0.18;
      this.rot = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.01;
      this.twinklePhase = Math.random() * Math.PI * 2;
      this.twinkleSpeed = 0.02 + Math.random() * 0.028;
      this.midColor = midHues[Math.floor(Math.random() * midHues.length)];
    }

    update() {
      this.y += this.vy;
      this.x += this.vx;
      this.rot += this.rotSpeed;
      this.twinklePhase += this.twinkleSpeed;

      if (this.x < -18) this.x = width + 14;
      else if (this.x > width + 18) this.x = -14;
      if (this.y > height + 20) this.reset(false);
    }

    draw() {
      const wave = 0.5 + 0.5 * Math.sin(this.twinklePhase);
      const scale = 0.6 + wave * 0.48;
      const r = this.size * scale;
      const inner = r * 0.24;
      const fadeStart = height * 0.84;
      const edgeFade = this.y > fadeStart ? Math.max(0, 1 - (this.y - fadeStart) / (height - fadeStart)) : 1;
      const alpha = (0.28 + wave * 0.34) * edgeFade;

      if (alpha <= 0.02) return;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.shadowColor = 'rgba(235, 220, 255, 0.72)';
      ctx.shadowBlur = 4;

      // Delicate liquid chrome fill
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.5, this.midColor);
      grad.addColorStop(1, '#A592CE');

      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(inner * 0.75, -inner * 0.75, r, 0);
      ctx.quadraticCurveTo(inner * 0.75, inner * 0.75, 0, r);
      ctx.quadraticCurveTo(-inner * 0.75, inner * 0.75, -r, 0);
      ctx.quadraticCurveTo(-inner * 0.75, -inner * 0.75, 0, -r);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle peak cross-flare glint
      if (wave > 0.9) {
        const glint = (wave - 0.9) / 0.1;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 * glint})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(-r * 1.4, 0);
        ctx.lineTo(r * 1.4, 0);
        ctx.moveTo(0, -r * 1.4);
        ctx.lineTo(0, r * 1.4);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  // 2) Iridescent Holographic 3D-Flipping Petals
  class HoloPetal {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -32;
      this.vy = 0.62 + Math.random() * 0.92;
      this.rot = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.022;
      this.flip = Math.random() * Math.PI * 2;
      this.flipSpeed = 0.016 + Math.random() * 0.024;
      this.scale = 0.24 + Math.random() * 0.2;
      this.swaySpeed = 0.008 + Math.random() * 0.012;
      this.swayAmount = 0.45 + Math.random() * 0.85;
      this.swayOffset = Math.random() * Math.PI * 2;
      this.hueShift = Math.random() * Math.PI * 2;
    }

    update() {
      this.y += this.vy;
      this.x += Math.sin(this.y * this.swaySpeed + this.swayOffset) * this.swayAmount - 0.12;
      this.rot += this.rotSpeed;
      this.flip += this.flipSpeed;
      this.hueShift += 0.015;

      if (this.x < -30) this.x = width + 20;
      else if (this.x > width + 30) this.x = -20;
      if (this.y > height + 36) this.reset(false);
    }

    draw() {
      const fadeStart = height * 0.84;
      const alpha = this.y > fadeStart
        ? Math.max(0, 1 - (this.y - fadeStart) / (height - fadeStart))
        : 0.78;
      if (alpha <= 0.02) return;

      const t = 0.5 + 0.5 * Math.sin(this.hueShift);
      const midR = Math.round(215 + 40 * t);
      const midG = Math.round(180 + 40 * (1 - t));
      const midB = 255;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.scale(this.scale * Math.cos(this.flip), this.scale);
      ctx.shadowColor = 'rgba(255, 179, 236, 0.55)';
      ctx.shadowBlur = 10;

      const grad = ctx.createLinearGradient(-16, -40, 16, 0);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
      grad.addColorStop(0.45, `rgba(${midR}, ${midG}, ${midB}, 0.84)`);
      grad.addColorStop(0.78, 'rgba(165, 220, 255, 0.78)');
      grad.addColorStop(1, 'rgba(255, 179, 236, 0.86)');

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-15, -10, -17, -32, 0, -42);
      ctx.bezierCurveTo(17, -32, 15, -10, 0, 0);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate glowing specular rim
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore();
    }
  }

  // 3) Sparse Micro Pearl Bokeh Glints
  class PearlBokeh {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.r = 1.6 + Math.random() * 2.8;
      this.vy = -0.1 - Math.random() * 0.22;
      this.phase = Math.random() * Math.PI * 2;
      this.speed = 0.015 + Math.random() * 0.025;
      this.isAqua = Math.random() > 0.5;
    }

    update() {
      this.y += this.vy;
      this.phase += this.speed;
      if (this.y < -12) {
        this.y = height + 12;
        this.x = Math.random() * width;
      }
    }

    draw() {
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.phase));
      ctx.save();
      ctx.globalAlpha = 0.52 * pulse;
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 2.8);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.45, this.isAqua ? 'rgba(165, 220, 255, 0.6)' : 'rgba(215, 180, 255, 0.6)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r * 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const stars = Array.from({ length: STAR_COUNT }, () => new ChromeSparkleStar());
  const petals = Array.from({ length: PETAL_COUNT }, () => new HoloPetal());
  const bokehs = Array.from({ length: BOKEH_COUNT }, () => new PearlBokeh());

  function renderAmbient() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < bokehs.length; i++) {
      bokehs[i].update();
      bokehs[i].draw();
    }
    for (let i = 0; i < petals.length; i++) {
      petals[i].update();
      petals[i].draw();
    }
    for (let i = 0; i < stars.length; i++) {
      stars[i].update();
      stars[i].draw();
    }

    ambientRafId = requestAnimationFrame(renderAmbient);
  }

  renderAmbient();
  window.addEventListener('resize', resizeCanvas);
}

/* --------------------------------------------------------------------------
   10. RSVP Form: Pure Vanilla Validation, Floating Tooltips & Stepper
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
const btnRsvpText = document.getElementById('btn-rsvp-text');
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

    // Replay horizontal shake without shifting surrounding layout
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

  // Smooth CTA text swap
  if (btnRsvpText) {
    btnRsvpText.textContent = isAccepting ? 'I’M COMING!' : 'SEND RESPONSE';
  }

  // Keep Guests & I'll Join For rows visible in place; disable when declining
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

// Custom numeric stepper arrows for Number of Guests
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

  // Collect selected celebrations when attending
  const selectedEvents = isAttending
    ? Array.from(document.querySelectorAll('input[name="events_attending"]:checked'))
        .map(cb => cb.value)
        .join(', ') || 'All Celebrations'
    : '';

  const divider = '━━━━━━━━━━━━━━━━━━━━━━';
  let msg = '';
  msg += `✨ *2nd ANNIVERSARY CELEBRATION — RSVP* ✨\n`;
  msg += `${divider}\n\n`;
  msg += `👤 *Guest Name:* ${name}\n`;
  msg += `📱 *Phone:* ${phone}\n`;
  msg += `💌 *Attendance:* ${isAttending ? 'Joyfully Accept 🎉' : 'Regretfully Decline'}\n`;

  if (isAttending) {
    msg += `👥 *Number of Guests:* ${guestsRaw}\n`;
    msg += `🥂 *Joining For:* ${selectedEvents}\n`;
  }

  msg += `\n${divider}\n`;
  msg += `_Rohan & Kavya • 2 Years of Us. Still Iconic._`;

  // Device-aware WhatsApp routing
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const waBase = isMobile ? 'https://api.whatsapp.com/send' : 'https://web.whatsapp.com/send';
  const waUrl = `${waBase}?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(msg)}`;

  window.open(waUrl, '_blank', 'noopener,noreferrer');

  // Reset form, validation states & defaults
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
