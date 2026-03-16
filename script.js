/* ===== Petal / Flower Canvas ===== */
function initPetals() {
  const canvas = document.getElementById('petal-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  const PETAL_COLOR = ['#ffb6c1','#ff69b4','#ffc0cb','#ff85b3','#ff4da6','#ffdde6'];
  const EMOJIS = ['🌸','🌺','💮','🏵️','🌹'];

  const petals = Array.from({ length: 55 }, () => makePetal(W, H));

  function makePetal(W, H, fromTop = false) {
    return {
      x: Math.random() * W,
      y: fromTop ? -20 : Math.random() * H,
      r: 6 + Math.random() * 10,
      speedY: 0.8 + Math.random() * 1.4,
      speedX: -0.5 + Math.random() * 1,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.03,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      color: PETAL_COLOR[Math.floor(Math.random() * PETAL_COLOR.length)],
      opacity: 0.5 + Math.random() * 0.4,
    };
  }

  function drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.rotate(Math.PI);
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.5);
    ctx.bezierCurveTo(size * 0.5, -size * 1.2, size * 1.3, -size * 0.1, 0, size * 0.8);
    ctx.bezierCurveTo(-size * 1.3, -size * 0.1, -size * 0.5, -size * 1.2, 0, -size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPetal(ctx, p) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 0.6, p.r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    petals.forEach((p, i) => {
      p.wobble += p.wobbleSpeed;
      p.x += p.speedX + Math.sin(p.wobble) * 0.8;
      p.y += p.speedY;
      p.rotation += p.rotSpeed;

      if (i % 4 === 0) {
        drawHeart(ctx, p.x, p.y, p.r * 0.9, p.color, p.opacity * 0.85);
      } else {
        drawPetal(ctx, p);
      }

      if (p.y > H + 20 || p.x < -30 || p.x > W + 30) {
        Object.assign(p, makePetal(W, H, true));
        p.x = Math.random() * W;
      }
    });
    requestAnimationFrame(animate);
  }

  animate();

  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });
}

/* ===== Floating Hearts Background ===== */
function initFloatingHearts() {
  const container = document.querySelector('.hearts-bg');
  if (!container) return;

  const emojis = ['❤️','💕','💗','💖','💝','💓','🌸','✨'];
  const count = 18;

  for (let i = 0; i < count; i++) {
    const h = document.createElement('div');
    h.className = 'float-heart';
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * 10;
    const duration = 8 + Math.random() * 8;
    const size = 0.9 + Math.random() * 1.2;
    h.style.cssText = `
      left: ${left}%;
      font-size: ${size}rem;
      animation-duration: ${duration}s;
      animation-delay: -${delay}s;
    `;
    container.appendChild(h);
  }
}

/* ===== Music Player ===== */
function initMusic() {
  const audio = document.getElementById('bg-music');
  const btn = document.getElementById('music-btn');
  const waves = document.querySelector('.music-waves');
  if (!audio || !btn) return;

  let isManuallyPaused = false;

  const updateUI = () => {
    if (audio.paused) {
      btn.textContent = '▶️';
      if (waves) waves.style.display = 'none';
    } else {
      btn.textContent = '⏸️';
      if (waves) waves.style.display = 'flex';
    }
  };

  const playAudio = () => {
    audio.play().then(() => {
      updateUI();
    }).catch(err => {
      console.log("Autoplay blocked, waiting for user interaction.");
    });
  };

  // Try to play immediately
  playAudio();

  // Also try on first interaction for browsers that block initial autoplay
  const startOnInteraction = () => {
    if (audio.paused && !isManuallyPaused) {
      playAudio();
    }
    document.removeEventListener('click', startOnInteraction);
    document.removeEventListener('touchstart', startOnInteraction);
    document.removeEventListener('scroll', startOnInteraction);
  };

  document.addEventListener('click', startOnInteraction);
  document.addEventListener('touchstart', startOnInteraction);
  document.addEventListener('scroll', startOnInteraction);

  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play();
      isManuallyPaused = false;
    } else {
      audio.pause();
      isManuallyPaused = true;
    }
    updateUI();
  });

  // ===== Video Sync Logic =====
  // Detect all videos and pause music when they play
  const videos = document.querySelectorAll('video');
  
  videos.forEach(video => {
    video.addEventListener('play', () => {
      if (!audio.paused) {
        audio.pause();
        updateUI();
      }
    });

    video.addEventListener('pause', () => {
      // Small delay to check if they clicked play on another video
      setTimeout(() => {
        const anyVideoPlaying = Array.from(videos).some(v => !v.paused && !v.ended);
        if (!anyVideoPlaying && !isManuallyPaused) {
          audio.play();
          updateUI();
        }
      }, 100);
    });

    video.addEventListener('ended', () => {
      const anyVideoPlaying = Array.from(videos).some(v => !v.paused && !v.ended);
      if (!anyVideoPlaying && !isManuallyPaused) {
        audio.play();
        updateUI();
      }
    });
  });
}

/* ===== Intersection Observer for Photo Cards ===== */
function initScrollReveal() {
  const cards = document.querySelectorAll('.photo-card');
  if (!cards.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 120);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(c => obs.observe(c));
}

/* ===== Photo upload handler ===== */
function initPhotoUpload() {
  document.querySelectorAll('.photo-placeholder').forEach(placeholder => {
    placeholder.addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        const card = placeholder.closest('.photo-card') || placeholder.parentElement;
        // Replace placeholder with heart-framed image
        const frame = document.createElement('div');
        frame.style.cssText = 'width:260px;height:260px;margin:0 auto;position:relative;';
        frame.innerHTML = `
          <svg viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;position:absolute;top:0;left:0;filter:drop-shadow(0 6px 18px rgba(255,105,180,0.4))">
            <defs>
              <clipPath id="hc${Math.random().toString(36).slice(2)}">
                <path d="M100 165 C60 135 10 105 10 65 C10 35 35 15 60 15 C75 15 90 23 100 35 C110 23 125 15 140 15 C165 15 190 35 190 65 C190 105 140 135 100 165Z"/>
              </clipPath>
            </defs>
            <path d="M100 165 C60 135 10 105 10 65 C10 35 35 15 60 15 C75 15 90 23 100 35 C110 23 125 15 140 15 C165 15 190 35 190 65 C190 105 140 135 100 165Z" fill="rgba(255,182,193,0.25)" stroke="#ff69b4" stroke-width="3"/>
          </svg>
          <img src="${url}" alt="Photo" style="width:70%;height:65%;object-fit:cover;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:2px;"/>
        `;
        placeholder.replaceWith(frame);
      };
      input.click();
    });
  });
}

/* ===== Video upload handler ===== */
function initVideoUpload() {
  const placeholder = document.querySelector('.video-placeholder');
  if (!placeholder) return;
  placeholder.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.src = url;
      video.controls = true;
      video.autoplay = true;
      video.style.width = '100%';
      placeholder.replaceWith(video);
    };
    input.click();
  });
}

/* ===== Nav active class ===== */
function markActiveNav() {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  initPetals();
  initFloatingHearts();
  initMusic();
  initScrollReveal();
  initPhotoUpload();
  initVideoUpload();
  markActiveNav();
});
