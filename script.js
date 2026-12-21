// Desafio de entrada: sem spoilers antes de cada acerto.
const CORRECT_CAT = 'cat';
const CORRECT_COLOR = 'laranja';

const gate = document.querySelector('#gate');
const site = document.querySelector('#site');
const catStep = document.querySelector('#catStep');
const colorStep = document.querySelector('#colorStep');
const progressFill = document.querySelector('#progressFill');
const stepLabel = document.querySelector('#stepLabel');
const catFeedback = document.querySelector('#catFeedback');
const colorFeedback = document.querySelector('#colorFeedback');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let unlocked = false;

// Etapa 1: Escolha do animal
document.querySelectorAll('.cat-choice').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.cat !== CORRECT_CAT) {
      catFeedback.textContent = 'Ainda não… tenta mais uma vez, meu bem. 💜';
      button.animate(
        [
          { transform: 'translateX(0) rotate(0)' },
          { transform: 'translateX(-7px) rotate(-2deg)' },
          { transform: 'translateX(7px) rotate(2deg)' },
          { transform: 'translateX(0)' }
        ],
        { duration: 350 }
      );
      return;
    }

    catFeedback.textContent = 'Você acertou! Uma etapa concluída. ✨';
    button.classList.add('chosen');
    progressFill.style.width = '100%';

    setTimeout(() => {
      catStep.classList.add('hidden');
      colorStep.classList.remove('hidden');
      stepLabel.textContent = 'ETAPA 02 · UMA NOVA DESCOBERTA';
    }, 650);
  });
});

// Etapa 2: Escolha da cor + pintura 3D do gatinho
document.querySelectorAll('.color-choice').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.color !== CORRECT_COLOR) {
      colorFeedback.textContent = 'Essa ainda não é a cor certa… tenta outra. 💜';
      button.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(0.95)' },
          { transform: 'scale(1)' }
        ],
        { duration: 260 }
      );
      return;
    }

    if (unlocked) return;
    unlocked = true;

    colorFeedback.textContent = 'Você conseguiu! Olha só o nosso peludinho! 🧡';
    document.querySelector('#paintSplash').classList.add('go');
    document.querySelector('#paintCat').classList.add('colored');
    document.querySelectorAll('.color-choice').forEach(b => (b.disabled = true));

    spawnPaintParticles(30);
    burstHearts(28);

    setTimeout(() => {
      gate.style.transition = 'opacity 0.9s ease, transform 0.9s ease';
      gate.style.opacity = '0';
      gate.style.transform = 'scale(1.04)';

      setTimeout(() => {
        gate.classList.add('hidden');
        site.classList.remove('hidden');
        site.classList.add('site-enter');
        startCounter();
        initReveal();
        initScrollAnimations();
        initActiveNav();
        burstHearts(38);
      }, 900);
    }, 1900);
  });
});

function spawnPaintParticles(count) {
  const container = document.querySelector('#paintParticles');
  if (!container) return;
  const colors = ['#e59348', '#f7b972', '#d5b4ff', '#fff5ea', '#ff8ea8'];

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'paint-dot';
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const distance = 45 + Math.random() * 95;
    const size = 5 + Math.random() * 8;

    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.background = colors[i % colors.length];
    dot.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
    dot.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);
    dot.style.boxShadow = `0 0 12px ${colors[i % colors.length]}`;

    container.append(dot);
    setTimeout(() => dot.remove(), 1200);
  }
}

// Contador do relacionamento (03/05/2025)
function startCounter() {
  const start = new Date(2025, 4, 3, 0, 0, 0);
  const update = () => {
    let diff = Math.max(0, Date.now() - start.getTime());
    const days = Math.floor(diff / 86400000);
    diff %= 86400000;
    const hours = Math.floor(diff / 3600000);
    diff %= 3600000;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    document.querySelector('#days').textContent = days.toLocaleString('pt-BR');
    document.querySelector('#hours').textContent = String(hours).padStart(2, '0');
    document.querySelector('#minutes').textContent = String(minutes).padStart(2, '0');
    const secEl = document.querySelector('#seconds');
    secEl.textContent = String(seconds).padStart(2, '0');
    secEl.classList.remove('tick');
    void secEl.offsetWidth;
    secEl.classList.add('tick');
  };
  update();
  setInterval(update, 1000);
}

// Galeria de fotos + Lightbox + Fotos no fundo do site
const input = document.querySelector('#photoInput');
const bgInput = document.querySelector('#bgPhotoInput');
const toggleBgBtn = document.querySelector('#toggleBgPhotos');
const bgPhotoLayer = document.querySelector('#bgPhotoLayer');
const bgSlideA = document.querySelector('#bgSlideA');
const bgSlideB = document.querySelector('#bgSlideB');
const gallery = document.querySelector('#gallery');
const photoCount = document.querySelector('#photoCount');
const lightbox = document.querySelector('#lightbox');
const lightboxImg = document.querySelector('#lightboxImg');
const lightboxClose = document.querySelector('#lightboxClose');

let photos = [];
let bgPhotos = [];
let bgEnabled = true;
let bgIndex = 0;
let bgUsingA = true;
let bgTimer = null;

input.addEventListener('change', event => {
  const files = [...event.target.files].filter(file => file.type.startsWith('image/'));
  files.forEach(file => {
    const url = URL.createObjectURL(file);
    photos.push({ file, url, id: crypto.randomUUID(), inBg: false });
  });
  renderGallery();
  input.value = '';
  if (files.length) {
    toast(`${files.length} ${files.length === 1 ? 'foto adicionada' : 'fotos adicionadas'} ao nosso álbum. 💜`);
  }
});

bgInput.addEventListener('change', event => {
  const files = [...event.target.files].filter(file => file.type.startsWith('image/'));
  if (!files.length) return;

  files.forEach(file => {
    const url = URL.createObjectURL(file);
    const id = crypto.randomUUID();
    photos.push({ file, url, id, inBg: true });
    bgPhotos.push({ id, url });
  });

  bgEnabled = true;
  renderGallery();
  syncBackgroundSlideshow();
  bgInput.value = '';
  toast(`${files.length} ${files.length === 1 ? 'foto colocada' : 'fotos colocadas'} no fundo do site! ✨`);
});

toggleBgBtn.addEventListener('click', () => {
  bgEnabled = !bgEnabled;
  updateBgToggleUI();
  if (bgEnabled && bgPhotos.length) {
    bgPhotoLayer.classList.remove('hidden');
    toast('Fotos de fundo ativadas! ✨');
  } else {
    bgPhotoLayer.classList.add('hidden');
    toast('Fotos de fundo pausadas.');
  }
});

function updateBgToggleUI() {
  if (!bgPhotos.length) {
    toggleBgBtn.classList.add('hidden');
    return;
  }
  toggleBgBtn.classList.remove('hidden');
  toggleBgBtn.classList.toggle('off', !bgEnabled);
  toggleBgBtn.textContent = bgEnabled ? `✨ Fundo: Ativo (${bgPhotos.length})` : '✨ Fundo: Pausado';
}

function syncBackgroundSlideshow() {
  clearInterval(bgTimer);
  updateBgToggleUI();

  if (!bgPhotos.length || !bgEnabled) {
    bgPhotoLayer.classList.add('hidden');
    return;
  }

  bgPhotoLayer.classList.remove('hidden');
  bgIndex = bgIndex % bgPhotos.length;
  showBgSlide(bgPhotos[bgIndex].url);

  if (bgPhotos.length > 1) {
    bgTimer = setInterval(() => {
      if (!bgEnabled || !bgPhotos.length) return;
      bgIndex = (bgIndex + 1) % bgPhotos.length;
      showBgSlide(bgPhotos[bgIndex].url);
    }, 6800);
  }
}

function showBgSlide(url) {
  const next = bgUsingA ? bgSlideB : bgSlideA;
  const prev = bgUsingA ? bgSlideA : bgSlideB;
  next.style.backgroundImage = `url("${url}")`;
  next.classList.add('active');
  prev.classList.remove('active');
  bgUsingA = !bgUsingA;
}

function renderGallery() {
  gallery.innerHTML = '';
  if (!photos.length) {
    gallery.innerHTML = `
      <div class="empty-gallery">
        <div>✧</div>
        <h3>Nosso álbum começa aqui</h3>
        <p>Toque em “Adicionar nossas fotos” ou escolha fotos para iluminar o fundo do site.</p>
      </div>`;
  }

  photos.forEach((photo, index) => {
    const card = document.createElement('div');
    card.className = 'photo-card';
    card.style.animationDelay = `${Math.min(index * 60, 300)}ms`;

    const img = document.createElement('img');
    img.src = photo.url;
    img.alt = 'Foto de nós dois';

    const setBgBtn = document.createElement('button');
    setBgBtn.className = `set-bg-photo${photo.inBg ? ' active' : ''}`;
    setBgBtn.type = 'button';
    setBgBtn.textContent = photo.inBg ? '✓ No fundo' : '🖼️ Fundo';
    setBgBtn.addEventListener('click', e => {
      e.stopPropagation();
      photo.inBg = !photo.inBg;
      if (photo.inBg) {
        bgPhotos.push({ id: photo.id, url: photo.url });
        bgEnabled = true;
        toast('Foto adicionada ao fundo do site! ✨');
      } else {
        bgPhotos = bgPhotos.filter(item => item.id !== photo.id);
        toast('Foto removida do fundo.');
      }
      renderGallery();
      syncBackgroundSlideshow();
    });

    const remove = document.createElement('button');
    remove.className = 'remove-photo';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remover foto');

    remove.addEventListener('click', e => {
      e.stopPropagation();
      URL.revokeObjectURL(photo.url);
      photos = photos.filter(item => item.id !== photo.id);
      bgPhotos = bgPhotos.filter(item => item.id !== photo.id);
      renderGallery();
      syncBackgroundSlideshow();
      toast('Foto removida do álbum.');
    });

    card.addEventListener('click', () => {
      lightboxImg.src = photo.url;
      lightbox.classList.remove('hidden');
    });

    card.append(img, setBgBtn, remove);
    gallery.append(card);
  });

  photoCount.textContent = `${photos.length} ${photos.length === 1 ? 'foto adicionada' : 'fotos adicionadas'}`;
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  lightboxImg.src = '';
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) closeLightbox();
});

// Botão de abraço na carta
const lovePulseBtn = document.querySelector('#lovePulseBtn');
if (lovePulseBtn) {
  lovePulseBtn.addEventListener('click', () => {
    burstHearts(30);
    toast('Abraço enviado com todo amor para você, meu xuxuzinho! 💜');
  });
}

// Animações de rolagem profundas (parágrafos da carta, headings, cartões)
function initScrollAnimations() {
  const targets = [...document.querySelectorAll('.scroll-anim, .scroll-stagger, .letter-p')];
  if (!targets.length) return;

  if (prefersReducedMotion) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach(el => observer.observe(el));
}

// Animações ao rolar + Navegação ativa
function initReveal() {
  const items = [...document.querySelectorAll('.hero, .section, .quote-section, footer')];
  items.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  items.forEach(el => observer.observe(el));
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();
}

function initActiveNav() {
  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...document.querySelectorAll('.nav-links a[data-nav]')];

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.nav === id);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );

  sections.forEach(section => observer.observe(section));
}

function updateScrollUI() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.querySelector('#scrollProgress').style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  document.querySelector('#backTop').classList.toggle('visible', window.scrollY > 520);
}

document.querySelector('#backTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const exploreToggle = document.querySelector('#exploreToggle');
exploreToggle.addEventListener('click', () => {
  const menu = document.querySelector('#exploreMenu');
  menu.classList.toggle('open');
  exploreToggle.setAttribute('aria-expanded', String(menu.classList.contains('open')));
});

document.querySelectorAll('#exploreMenu a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('#exploreMenu').classList.remove('open');
    exploreToggle.setAttribute('aria-expanded', 'false');
  });
});

// Efeito 3D Tilt suave nos cards (desktop)
function initTiltCards() {
  if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

  document.querySelectorAll('.tilt-card').forEach(card => {
    const maxTilt = Number(card.dataset.tiltMax || 6);

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateY = (x * maxTilt * 2).toFixed(2);
      const rotateX = (-y * maxTilt * 2).toFixed(2);
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// Canvas 3D sutil de estrelas e partículas roxas/brancas
function initBgCanvas() {
  if (prefersReducedMotion) return;
  const canvas = document.querySelector('#bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  window.addEventListener(
    'mousemove',
    e => {
      mouseX = (e.clientX / width - 0.5) * 20;
      mouseY = (e.clientY / height - 0.5) * 20;
    },
    { passive: true }
  );

  const count = Math.min(85, Math.floor((width * height) / 16000));
  const stars = Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * width * 1.4,
    y: (Math.random() - 0.5) * height * 1.4,
    z: Math.random() * 800 + 100,
    size: Math.random() * 2 + 0.6,
    hue: Math.random() > 0.35 ? '213, 180, 255' : '250, 247, 255'
  }));

  function render() {
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;

    for (const s of stars) {
      s.z -= 0.45;
      if (s.z <= 20) {
        s.z = 900;
        s.x = (Math.random() - 0.5) * width * 1.4;
        s.y = (Math.random() - 0.5) * height * 1.4;
      }

      const scale = 320 / s.z;
      const px = cx + (s.x - mouseX * (900 / s.z)) * scale;
      const py = cy + (s.y - mouseY * (900 / s.z)) * scale;

      if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

      const alpha = Math.min(0.8, (1 - s.z / 900) * 0.92);
      const radius = Math.max(0.5, s.size * scale);

      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.hue}, ${alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(render);
  }

  render();
}

// Partículas de corações e brilhos
function burstHearts(amount) {
  if (prefersReducedMotion) return;
  const layer = document.querySelector('#sparkleLayer');
  const symbols = ['♡', '✦', '♥', '✧'];

  for (let i = 0; i < amount; i++) {
    const el = document.createElement('span');
    el.className = 'sparkle';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + '%';
    el.style.top = 45 + Math.random() * 45 + '%';
    el.style.fontSize = 11 + Math.random() * 17 + 'px';
    el.style.animationDelay = Math.random() * 0.7 + 's';
    layer.append(el);
    setTimeout(() => el.remove(), 2600);
  }
}

let toastTimer;
function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

// Chuva suave de emojis de corações caindo no fundo
function initFallingHearts() {
  if (prefersReducedMotion) return;
  const layer = document.querySelector('#fallingHeartsLayer');
  if (!layer) return;

  const emojis = ['💜', '❤️', '🩷', '🤍', '💖', '✨'];

  function spawnFallingHeart() {
    if (document.hidden) return;
    const heart = document.createElement('span');
    heart.className = 'falling-heart';
    heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];

    const left = Math.random() * 100;
    const size = 12 + Math.random() * 14;
    const duration = 7.5 + Math.random() * 6;
    const sway = (Math.random() - 0.5) * 90;
    const rot = (Math.random() - 0.5) * 260;
    const maxOp = 0.28 + Math.random() * 0.34;

    heart.style.left = `${left}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.setProperty('--dur', `${duration}s`);
    heart.style.setProperty('--sway', `${sway}px`);
    heart.style.setProperty('--rot', `${rot}deg`);
    heart.style.setProperty('--max-op', maxOp.toFixed(2));

    layer.append(heart);
    setTimeout(() => heart.remove(), duration * 1000 + 200);
  }

  for (let i = 0; i < 6; i++) {
    setTimeout(spawnFallingHeart, i * 450);
  }
  setInterval(spawnFallingHeart, 950);
}

// Inicialização
initBgCanvas();
initTiltCards();
initFallingHearts();

// Pequenos brilhos ocasionais, sem bloquear cliques ou leitura.
setInterval(() => {
  if (!site.classList.contains('hidden') && Math.random() > 0.35) {
    burstHearts(2);
  }
}, 4000);
