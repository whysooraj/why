// app.js - Main interactions, Vizag time offset, sound, toast, and copy helpers
(function () {
  'use strict';

  // 0. Top Route Progress Bar + Scroll Reveal
  const progressBar = document.createElement('div');
  progressBar.id = 'route-progress';
  document.body.appendChild(progressBar);

  function triggerProgress(targetScale) {
    progressBar.classList.add('active');
    progressBar.style.transform = `scaleX(${targetScale})`;
  }

  triggerProgress(0.7);
  window.addEventListener('load', () => {
    triggerProgress(1);
    setTimeout(() => {
      progressBar.classList.remove('active');
      setTimeout(() => { progressBar.style.transform = 'scaleX(0)'; }, 250);
    }, 180);
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href && !href.startsWith('#') && !href.startsWith('mailto:') && !link.hasAttribute('download') && link.target !== '_blank') {
      triggerProgress(0.65);
    }
  });

  // 1. Theme Management (with View Transitions if supported)
  const themeBtn = document.getElementById('theme-toggle');
  const html = document.documentElement;

  function initTheme() {
    const saved = localStorage.getItem('why_theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }
  initTheme();

  if (themeBtn) {
    themeBtn.addEventListener('click', (e) => {
      const willBeDark = !html.classList.contains('dark');
      if (window.sound) window.sound.play('toggle', { up: willBeDark });

      const toggle = () => {
        html.classList.toggle('dark');
        const isDark = html.classList.contains('dark');
        localStorage.setItem('why_theme', isDark ? 'dark' : 'light');
        if (window.avatar && window.avatar.onThemeChange) {
          window.avatar.onThemeChange(isDark);
        }
      };

      if (!document.startViewTransition) {
        toggle();
        return;
      }

      document.startViewTransition(toggle);
    });
  }

  // 2. Sound Toggle
  const soundBtn = document.getElementById('sound-toggle');
  const soundIcon = document.getElementById('sound-icon');

  function updateSoundUI() {
    if (!soundIcon) return;
    const on = window.sound ? window.sound.enabled : true;
    soundIcon.innerHTML = on
      ? `<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`
      : `<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;
  }
  updateSoundUI();

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      if (window.sound) {
        window.sound.toggle();
        updateSoundUI();
      }
    });
  }

  // 3. Dynamic Vizag Time Clock & Visitor Timezone Difference
  const timeEl = document.getElementById('ist-time');
  function updateTime() {
    if (!timeEl) return;
    try {
      const now = new Date();
      const istFmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      const istStr = istFmt.format(now).toLowerCase();

      // Calculate visitor offset difference in minutes
      const visitorOffset = -now.getTimezoneOffset(); // in minutes from UTC
      const istOffset = 330; // IST is UTC+5:30 = 330 mins
      const diffMins = istOffset - visitorOffset;

      let diffStr = '';
      if (diffMins !== 0) {
        const absDiff = Math.abs(diffMins);
        const hours = Math.floor(absDiff / 60);
        const mins = absDiff % 60;
        const hPart = hours ? `${hours}h` : '';
        const mPart = mins ? ` ${mins}m` : '';
        const direction = diffMins > 0 ? 'ahead' : 'behind';
        diffStr = ` // ${hPart}${mPart} ${direction}`;
      }

      timeEl.textContent = `${istStr} · vizag${diffStr}`;
    } catch (e) {}
  }
  updateTime();
  setInterval(updateTime, 30000);

  // 4. Time-Sensitive Human Footer Greeting
  const greetingEl = document.getElementById('footer-greeting');
  if (greetingEl) {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      greetingEl.textContent = 'up this early? crack open a cold diet coke first :)';
    } else if (hour >= 12 && hour < 17) {
      greetingEl.textContent = 'shouldn’t you be working right now? :)';
    } else if (hour >= 17 && hour < 22) {
      greetingEl.textContent = 'done for the day? go do something fun :)';
    } else {
      greetingEl.textContent = 'up this late? go get some sleep :)';
    }
  }

  // 5. Toast Island Helper
  let toastTimer = null;
  function showToast(msg) {
    let toast = document.getElementById('toast-island');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-island';
      toast.className = 'toast-island';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }
  window.showToast = showToast;

  // 6. Copy Email with Sound & Avatar Reaction
  const copyBtns = document.querySelectorAll('[data-copy-email]');
  copyBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = btn.getAttribute('data-copy-email') || 'whysooraj.official@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        if (window.sound) window.sound.play('copy');
        if (window.avatar) window.avatar.poke();
        showToast('copied to clipboard · talk soon :)');
      });
    });
  });

  // 7. Tab Switch Title Hook
  const defaultTitle = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? 'i noticed you left.' : defaultTitle;
  });

  // 8. Easter Egg Keyboard Shortcut ('r' or 'R')
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'r' || e.key === 'R') {
      if (window.sound) window.sound.play('reload');
      showToast('Performing hot reload...');
    }
  });

  // 9. Smooth Scroll Reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }
  // 5. Live Chess.com Stats (on human.html)
  const chessEloEl = document.getElementById('chess-elo');
  if (chessEloEl) {
    const user = 'whysooraj';
    fetch(`https://api.chess.com/pub/player/${user}/stats`)
      .then((r) => r.json())
      .then((d) => {
        const rapid = d.chess_rapid?.last?.rating;
        const bullet = d.chess_bullet?.last?.rating;
        const parts = [];
        if (rapid) parts.push(`${rapid} rapid`);
        if (bullet) parts.push(`${bullet} bullet`);
        chessEloEl.textContent = parts.length ? parts.join(' / ') : 'unrated';
      })
      .catch(() => { chessEloEl.textContent = 'unavailable'; });

    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const todayStr = now.toDateString();
    fetch(`https://api.chess.com/pub/player/${user}/games/${yyyy}/${mm}`)
      .then((r) => r.json())
      .then((d) => {
        const games = d.games || [];
        const todayCount = games.filter((g) => new Date(g.end_time * 1000).toDateString() === todayStr).length;
        const todayEl = document.getElementById('chess-today');
        if (todayEl) todayEl.textContent = `${todayCount} played`;

        let streak = 0;
        let streakType = null;
        for (let i = games.length - 1; i >= 0; i--) {
          const g = games[i];
          const isWhite = g.white?.username?.toLowerCase() === user;
          const res = isWhite ? g.white?.result : g.black?.result;
          const won = res === 'win';
          if (streakType === null) {
            streakType = won ? 'W' : 'L';
            streak = 1;
          } else if ((won && streakType === 'W') || (!won && streakType === 'L')) {
            streak++;
          } else {
            break;
          }
        }
        const streakEl = document.getElementById('chess-streak');
        if (streakEl) streakEl.textContent = streak ? `${streak}${streakType}` : '0';
      })
      .catch(() => {});
  }
  // 6. GSAP Story & Scroll Choreography (zero render-blocking, GPU-only)
  if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero entrance stagger
    const heroItems = document.querySelectorAll('.hero-title, .hero-bio, .hero-actions, .avatar-wrap');
    if (heroItems.length) {
      window.gsap.from(heroItems, {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    // Story / Case-study scroll progression + subtle image parallax
    if (window.ScrollTrigger) {
      document.querySelectorAll('.case-study, .human-text > p, .human-quote, .heatmap-card').forEach((el) => {
        window.gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      document.querySelectorAll('.case-preview img').forEach((img) => {
        window.gsap.fromTo(img,
          { yPercent: -4, scale: 1.04 },
          {
            yPercent: 4,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6
            }
          }
        );
      });

      document.querySelectorAll('.human-media-grid').forEach((grid) => {
        const cards = grid.querySelectorAll('.human-media-card');
        if (!cards.length) return;
        window.gsap.from(cards, {
          y: 16,
          scale: 0.97,
          opacity: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: grid,
            start: 'top 88%',
            once: true
          }
        });
      });
    }

    // Interactive cursor-tracking tilt on previews & media cards
    document.querySelectorAll('.case-preview, .human-media-card').forEach((card) => {
      const rx = window.gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power2.out' });
      const ry = window.gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power2.out' });
      card.style.transformPerspective = '800px';
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        rx(-y * 5);
        ry(x * 5);
      });
      card.addEventListener('pointerleave', () => {
        rx(0);
        ry(0);
      });
    });
  }
  // 7. Auto-attach monochrome icons to .text-link (GitHub, Case Study book, External)
  const ghSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>';
  const bookSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
  const globeSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

  document.querySelectorAll('.text-link').forEach((link) => {
    if (link.querySelector('svg')) return;
    const text = link.textContent.toLowerCase();
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (href.includes('github.com') || text.includes('github') || text.includes('repo') || text.includes('view profile')) {
      link.insertAdjacentHTML('afterbegin', ghSvg);
    } else if (text.includes('case study') || href.includes('project-')) {
      link.insertAdjacentHTML('afterbegin', bookSvg);
    } else if (text.includes('live') || text.includes('visit') || text.includes('all projects')) {
      link.insertAdjacentHTML('afterbegin', globeSvg);
    }
  });
})();
