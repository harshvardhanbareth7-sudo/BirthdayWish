/* =========================================================================
   HAPPY BIRTHDAY JAN — SCRIPT
   Handles: loading sequence, scene navigation, particles, typewriter,
   gallery lightbox, gift boxes, quiz, balloons, countdown, cake,
   confetti + fireworks, background music, replay.
   ========================================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     SCENE ORDER + NAVIGATION
     --------------------------------------------------------------------- */
  const SCENE_ORDER = [
    'loading', 'welcome', 'story', 'gallery', 'gifts',
    'quiz', 'balloons', 'countdown', 'cake', 'letter', 'final'
  ];

  const sceneEls = {};
  SCENE_ORDER.forEach((name) => {
    sceneEls[name] = document.getElementById('scene-' + name);
  });

  const progressWrap = document.getElementById('scene-progress');
  // Progress dots exclude the loading scene.
  const progressScenes = SCENE_ORDER.filter((s) => s !== 'loading');
  progressScenes.forEach((name) => {
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.dataset.scene = name;
    progressWrap.appendChild(dot);
  });

  function updateProgress(current) {
    const dots = progressWrap.querySelectorAll('.dot');
    dots.forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.scene === current);
    });
  }

  function goToScene(name) {
    SCENE_ORDER.forEach((s) => {
      const el = sceneEls[s];
      if (!el) return;
      if (s === name) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });
    updateProgress(name);
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

    // Trigger scene-specific start logic
    if (name === 'story') startTypewriterStory();
    if (name === 'gallery') { /* static, nothing to init */ }
    if (name === 'gifts') initGifts();
    if (name === 'quiz') initQuiz();
    if (name === 'balloons') initBalloons();
    if (name === 'countdown') startCountdown();
    if (name === 'cake') initCake();
    if (name === 'letter') startTypewriterLetter();
    if (name === 'final') celebrateFinal();
  }

  document.querySelectorAll('.next-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = btn.dataset.next;
      const idx = SCENE_ORDER.indexOf(current);
      const nextScene = SCENE_ORDER[idx + 1];
      if (nextScene) goToScene(nextScene);
    });
  });

  /* ---------------------------------------------------------------------
     AMBIENT PARTICLES (soft floating sparkles across whole site)
     --------------------------------------------------------------------- */
  function spawnParticles() {
    const layer = document.getElementById('particles');
    const count = window.innerWidth < 600 ? 18 : 32;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = 2 + Math.random() * 4;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.bottom = '-10px';
      p.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
      p.style.animationDuration = (10 + Math.random() * 14) + 's';
      p.style.animationDelay = (Math.random() * 14) + 's';
      layer.appendChild(p);
    }
  }
  spawnParticles();

  /* ---------------------------------------------------------------------
     LOADING SCREEN
     --------------------------------------------------------------------- */
  const loadingLines = [
    '✨ Preparing your surprise...',
    'Loading memories...',
    'Loading happiness...'
  ];
  const loadingLineEl = document.getElementById('loading-line');
  const loadingFill = document.getElementById('loading-fill');

  function runLoadingSequence() {
    let lineIndex = 0;
    loadingLineEl.textContent = loadingLines[0];

    const lineTimer = setInterval(() => {
      lineIndex++;
      if (lineIndex < loadingLines.length) {
        loadingLineEl.style.opacity = 0;
        setTimeout(() => {
          loadingLineEl.textContent = loadingLines[lineIndex];
          loadingLineEl.style.opacity = 1;
        }, 260);
      } else {
        clearInterval(lineTimer);
      }
    }, 900);

    // Animate the bar to 100% over ~2.8s
    requestAnimationFrame(() => {
      loadingFill.style.width = '100%';
    });

    setTimeout(() => {
      goToScene('welcome');
    }, 2900);
  }

  window.addEventListener('DOMContentLoaded', runLoadingSequence);
  // In case DOMContentLoaded already fired
  if (document.readyState !== 'loading') runLoadingSequence();

  /* ---------------------------------------------------------------------
     WELCOME → START SURPRISE
     --------------------------------------------------------------------- */
  const startBtn = document.getElementById('start-surprise-btn');
  const sparkleField = document.querySelector('.sparkle-field');

  function spawnWelcomeSparkles() {
    if (!sparkleField) return;
    for (let i = 0; i < 20; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * 2.4) + 's';
      sparkleField.appendChild(s);
    }
  }
  spawnWelcomeSparkles();

  startBtn.addEventListener('click', () => {
    playMusic();
    goToScene('story');
  });

  /* ---------------------------------------------------------------------
     BACKGROUND MUSIC
     --------------------------------------------------------------------- */
  const musicBtn = document.getElementById('music-toggle');
  const bgMusic = document.getElementById('bg-music');
  let musicStarted = false;

  function playMusic() {
    if (musicStarted) return;
    musicStarted = true;
    bgMusic.volume = 0.55;
    const playPromise = bgMusic.play();
    if (playPromise && playPromise.then) {
      playPromise.then(() => {
        musicBtn.classList.add('playing');
      }).catch(() => {
        // Autoplay blocked or file missing — user can tap the button
        musicStarted = false;
      });
    }
  }

  musicBtn.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        musicBtn.classList.add('playing');
        musicStarted = true;
      }).catch(() => {
        alert('Add your song at assets/music/music.mp3 to enable background music 🎵');
      });
    } else {
      bgMusic.pause();
      musicBtn.classList.remove('playing');
    }
  });

  function setEmotionalMusic() {
    // Slightly lower volume + could swap track for an "emotional" cue.
    if (!bgMusic.paused) {
      bgMusic.volume = 0.35;
    }
  }

  /* ---------------------------------------------------------------------
     GENERIC TYPEWRITER HELPER
     --------------------------------------------------------------------- */
  function typewrite(el, text, speed, onDone) {
    el.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    cursor.textContent = '\u00A0';
    let i = 0;

    function tick() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        el.appendChild(cursor);
        i++;
        setTimeout(tick, speed);
      } else {
        cursor.remove();
        if (onDone) onDone();
      }
    }
    tick();
  }

  /* ---------------------------------------------------------------------
     STORY SCENE
     --------------------------------------------------------------------- */
  const storyText = [
    'Dear Jan ❤️',
    '',
    'Some people enter our lives...',
    'and quietly become our favourite place.',
    '',
    'Thank you for every laugh...',
    'every memory...',
    'every stupid conversation...',
    '',
    'Today is your day.',
    'And I hope this website makes you smile.'
  ].join('\n');

  let storyStarted = false;
  function startTypewriterStory() {
    if (storyStarted) return;
    storyStarted = true;
    const el = document.getElementById('story-text');
    const nextBtn = document.querySelector('#scene-story .next-btn');
    typewrite(el, storyText, 32, () => {
      nextBtn.hidden = false;
    });
  }

  /* ---------------------------------------------------------------------
     MEMORY GALLERY — LIGHTBOX
     --------------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  document.querySelectorAll('.polaroid').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = card.dataset.caption || '';
      lightbox.hidden = false;
    });
  });
  lightboxClose.addEventListener('click', () => { lightbox.hidden = true; });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  /* ---------------------------------------------------------------------
     OPEN ME GIFTS
     --------------------------------------------------------------------- */
  const giftMessages = [
    { emoji: '🎁', text: 'You are my favourite human ❤️' },
    { emoji: '💌', text: "Thank you for tolerating me 😂" },
    { emoji: '🌸', text: 'You deserve every happiness.' },
    { emoji: '⭐', text: "I'll always be there." },
    { emoji: '🎀', text: "You're the loudest laugh in every room, and I love that." },
    { emoji: '💖', text: 'Here\'s to more memories, more chaos, more us.' }
  ];

  let giftsInitialized = false;
  let giftsOpenedCount = 0;

  function initGifts() {
    if (giftsInitialized) return;
    giftsInitialized = true;
    const grid = document.getElementById('gift-grid');
    const nextBtn = document.getElementById('gifts-next');

    giftMessages.forEach((msg, index) => {
      const box = document.createElement('div');
      box.className = 'gift-box';
      box.innerHTML = `
        <div class="gift-face">${msg.emoji}</div>
        <div class="gift-reveal">${msg.text}</div>
      `;
      box.addEventListener('click', () => {
        if (box.classList.contains('opened')) return;
        box.classList.add('opened');
        burstConfettiAt(box);
        spawnHeartBurst(box);
        giftsOpenedCount++;
        if (giftsOpenedCount === giftMessages.length) {
          nextBtn.hidden = false;
        }
      });
      grid.appendChild(box);
    });
  }

  function spawnHeartBurst(originEl) {
    const rect = originEl.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = ['❤️', '💗', '💕'][i % 3];
      heart.style.left = (rect.left + rect.width / 2 + (Math.random() * 40 - 20)) + 'px';
      heart.style.bottom = (window.innerHeight - rect.top) + 'px';
      heart.style.setProperty('--hx', (Math.random() * 60 - 30) + 'px');
      heart.style.animationDuration = (2 + Math.random()) + 's';
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 3200);
    }
  }

  /* ---------------------------------------------------------------------
     FRIENDSHIP QUIZ
     --------------------------------------------------------------------- */
  const quizQuestions = [
    {
      q: 'What is Jan\'s unofficial superpower?',
      options: ['Turning any place into a party', 'Finding the best food in 2 minutes flat', 'Making everyone feel like family'],
      correct: 2
    },
    {
      q: "If Jan's life had a theme song, it would be...",
      options: ['Something loud and unforgettable', 'A song you can\'t stop replaying', 'Both, obviously'],
      correct: 2
    },
    {
      q: 'The real reason we\'re still best friends is...',
      options: ['We just get each other', 'Neither of us can survive without the other\'s chaos', 'All of the above ❤️'],
      correct: 2
    }
  ];

  let quizInitialized = false;
  let quizIndex = 0;

  function initQuiz() {
    if (quizInitialized) return;
    quizInitialized = true;

    const dotsWrap = document.getElementById('quiz-dots');
    quizQuestions.forEach(() => {
      const d = document.createElement('span');
      d.className = 'qdot';
      dotsWrap.appendChild(d);
    });

    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const card = document.getElementById('quiz-card');
    if (quizIndex >= quizQuestions.length) {
      card.innerHTML = `
        <p class="quiz-question">You know Jan better than Jan knows Jan. 🏆</p>
        <button class="btn-glow" id="quiz-continue">Continue the surprise →</button>
      `;
      document.getElementById('quiz-continue').addEventListener('click', () => goToScene('balloons'));
      burstConfettiAt(card);
      return;
    }

    const item = quizQuestions[quizIndex];
    delete card.dataset.answered;
    card.innerHTML = `
      <p class="quiz-question">${item.q}</p>
      <div class="quiz-options"></div>
      <p class="quiz-result" hidden></p>
    `;
    const optionsWrap = card.querySelector('.quiz-options');
    const resultEl = card.querySelector('.quiz-result');

    item.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (card.dataset.answered) return;
        card.dataset.answered = 'true';
        if (i === item.correct) btn.classList.add('correct');
        resultEl.hidden = false;
        resultEl.textContent = '💜 Correct-ish — because with Jan, every answer is the right one.';
        burstConfettiAt(card);

        const dots = document.querySelectorAll('.qdot');
        dots[quizIndex].classList.add('done');

        setTimeout(() => {
          quizIndex++;
          renderQuizQuestion();
        }, 1400);
      });
      optionsWrap.appendChild(btn);
    });
  }

  /* ---------------------------------------------------------------------
     BALLOONS
     --------------------------------------------------------------------- */
  const balloonColors = ['#F3A9C6', '#D9CBFA', '#C9A8F5', '#E8B4B8', '#FBD3E0'];
  const balloonEmojis = ['🎉', '❤️', '✨', '🥳', '💫', '🎂'];
  let balloonsInitialized = false;

  function initBalloons() {
    if (balloonsInitialized) return;
    balloonsInitialized = true;
    const field = document.getElementById('balloon-field');
    const count = window.innerWidth < 600 ? 8 : 12;

    for (let i = 0; i < count; i++) {
      const b = document.createElement('div');
      b.className = 'balloon';
      const hueSet = balloonColors[i % balloonColors.length];
      b.style.background = `radial-gradient(circle at 35% 30%, #fff, ${hueSet})`;
      b.style.left = (Math.random() * 90) + '%';
      b.style.animationDuration = (9 + Math.random() * 6) + 's';
      b.style.animationDelay = (Math.random() * 5) + 's';
      b.dataset.emoji = balloonEmojis[i % balloonEmojis.length];

      b.addEventListener('click', () => {
        if (b.classList.contains('popped')) return;
        b.classList.add('popped');
        const rect = b.getBoundingClientRect();
        const emoji = document.createElement('span');
        emoji.className = 'balloon-emoji';
        emoji.textContent = b.dataset.emoji;
        emoji.style.left = rect.left + 'px';
        emoji.style.top = rect.top + 'px';
        field.appendChild(emoji);
        setTimeout(() => emoji.remove(), 900);
      });

      field.appendChild(b);
    }
  }

  /* ---------------------------------------------------------------------
     COUNTDOWN
     --------------------------------------------------------------------- */
  let countdownStarted = false;
  function startCountdown() {
    if (countdownStarted) return;
    countdownStarted = true;
    const numEl = document.getElementById('countdown-number');
    let n = 5;
    numEl.textContent = n;

    const timer = setInterval(() => {
      n--;
      if (n > 0) {
        numEl.textContent = n;
        numEl.style.animation = 'none';
        void numEl.offsetWidth;
        numEl.style.animation = '';
      } else {
        clearInterval(timer);
        sceneEls.countdown.classList.add('scene-countdown-magic');
        burstConfettiFullScreen();
        setTimeout(() => goToScene('cake'), 900);
      }
    }, 1000);
  }

  /* ---------------------------------------------------------------------
     BIRTHDAY CAKE
     --------------------------------------------------------------------- */
  let cakeInitialized = false;
  let candlesLit = 0;

  function initCake() {
    if (cakeInitialized) return;
    cakeInitialized = true;
    const cakeWrap = document.getElementById('cake-wrap');
    const wishBtn = document.getElementById('wish-btn');
    const candles = [
      document.getElementById('candle-1'),
      document.getElementById('candle-2'),
      document.getElementById('candle-3')
    ];

    cakeWrap.addEventListener('click', () => {
      if (candlesLit >= candles.length) return;
      const candle = candles[candlesLit];
      candle.setAttribute('data-lit', 'true');
      candlesLit++;
      if (candlesLit === candles.length) {
        setTimeout(() => { wishBtn.hidden = false; }, 400);
      }
    });

    wishBtn.addEventListener('click', () => {
      launchFireworks();
      burstConfettiFullScreen();
      spawnFloatingHeartsBurst();
      setEmotionalMusic();
      setTimeout(() => goToScene('letter'), 2600);
    });
  }

  /* ---------------------------------------------------------------------
     FINAL LETTER
     --------------------------------------------------------------------- */
  const letterText = [
    'Dear Jan ❤️',
    '',
    'Happy Birthday.',
    '',
    'Thank you for every laugh.',
    'Every memory.',
    'Every smile.',
    '',
    'Thank you for being my safe place.',
    '',
    'May all your dreams come true.',
    'Stay exactly the amazing person you are.',
    '',
    'Love,',
    'Khushi ❤️'
  ].join('\n');

  let letterStarted = false;
  function startTypewriterLetter() {
    if (letterStarted) return;
    letterStarted = true;
    const el = document.getElementById('letter-text');
    const nextBtn = document.querySelector('#scene-letter .next-btn');
    typewrite(el, letterText, 34, () => {
      nextBtn.hidden = false;
    });
  }

  /* ---------------------------------------------------------------------
     FINAL SCENE
     --------------------------------------------------------------------- */
  let finalCelebrated = false;
  function celebrateFinal() {
    burstConfettiFullScreen();
    launchFireworks();
    spawnFloatingHeartsBurst();
    if (!finalCelebrated) {
      finalCelebrated = true;
      const interval = setInterval(() => {
        if (!sceneEls.final.classList.contains('active')) {
          clearInterval(interval);
          return;
        }
        launchFireworks(1);
      }, 1800);
    }
  }

  document.getElementById('replay-btn').addEventListener('click', () => {
    // Reset lightweight state so the surprise can be replayed fully.
    storyStarted = false;
    letterStarted = false;
    countdownStarted = false;
    candlesLit = 0;
    cakeInitialized = false;
    document.querySelectorAll('.candle').forEach((c) => c.setAttribute('data-lit', 'false'));
    document.getElementById('wish-btn').hidden = true;
    goToScene('welcome');
    setTimeout(initCake, 50);
  });

  function spawnFloatingHeartsBurst() {
    for (let i = 0; i < 16; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = ['❤️', '💗', '💜', '✨'][i % 4];
      heart.style.left = Math.random() * 100 + 'vw';
      heart.style.bottom = '-20px';
      heart.style.setProperty('--hx', (Math.random() * 120 - 60) + 'px');
      heart.style.animationDuration = (3 + Math.random() * 2) + 's';
      heart.style.animationDelay = (Math.random() * 0.6) + 's';
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 6000);
    }
  }

  /* =========================================================================
     CONFETTI (canvas)
     ========================================================================= */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let confettiRunning = false;

  function resizeCanvases() {
    [confettiCanvas, fireworksCanvas].forEach((c) => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    });
  }

  const confettiColors = ['#F3A9C6', '#D9CBFA', '#C9A8F5', '#E8B4B8', '#FBD3E0', '#ffffff'];

  function createConfettiBatch(x, y, count) {
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x, y,
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * -8 - 2,
        gravity: 0.25,
        size: 4 + Math.random() * 5,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 90 + Math.random() * 40
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(animateConfetti);
    }
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles.forEach((p) => {
      p.vy += p.gravity * 0.15;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life++;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rotation * Math.PI) / 180);
      confettiCtx.fillStyle = p.color;
      confettiCtx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      confettiCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      confettiCtx.restore();
    });
    confettiParticles = confettiParticles.filter((p) => p.life < p.maxLife);
    if (confettiParticles.length > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiRunning = false;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  function burstConfettiAt(el) {
    const rect = el.getBoundingClientRect();
    createConfettiBatch(rect.left + rect.width / 2, rect.top + rect.height / 2, 44);
  }

  function burstConfettiFullScreen() {
    const w = window.innerWidth;
    createConfettiBatch(w * 0.2, 0, 60);
    createConfettiBatch(w * 0.5, 0, 60);
    createConfettiBatch(w * 0.8, 0, 60);
  }

  /* =========================================================================
     FIREWORKS (canvas)
     ========================================================================= */
  const fireworksCanvas = document.getElementById('fireworks-canvas');
  const fwCtx = fireworksCanvas.getContext('2d');
  let fireworkParticles = [];
  let fireworksRunning = false;

  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);

  const fireworkColors = ['#F3A9C6', '#D9CBFA', '#C9A8F5', '#E8B4B8', '#ffffff', '#FBD3E0'];

  function createFirework(x, y) {
    const count = 40;
    const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 2 + Math.random() * 3;
      fireworkParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.05,
        life: 0,
        maxLife: 60 + Math.random() * 20,
        color,
        size: 2 + Math.random() * 2
      });
    }
    if (!fireworksRunning) {
      fireworksRunning = true;
      requestAnimationFrame(animateFireworks);
    }
  }

  function animateFireworks() {
    fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    fireworkParticles.forEach((p) => {
      p.vy += p.gravity;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.x += p.vx;
      p.y += p.vy;
      p.life++;
      fwCtx.beginPath();
      fwCtx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      fwCtx.fillStyle = p.color;
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
    });
    fireworkParticles = fireworkParticles.filter((p) => p.life < p.maxLife);
    if (fireworkParticles.length > 0) {
      requestAnimationFrame(animateFireworks);
    } else {
      fireworksRunning = false;
      fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    }
  }

  function launchFireworks(bursts) {
    const n = bursts || 3;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const x = window.innerWidth * (0.2 + Math.random() * 0.6);
        const y = window.innerHeight * (0.15 + Math.random() * 0.35);
        createFirework(x, y);
      }, i * 350);
    }
  }

})();
