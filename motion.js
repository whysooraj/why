// motion.js - Single owner of GSAP Motion Redesign for whysooraj
(function () {
  'use strict';

  if (typeof window.gsap === 'undefined') return;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger || null;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  // Helper: wrap .case-preview contents once for layered transform ownership
  function prepareCasePreviews() {
    document.querySelectorAll('.case-preview').forEach((preview) => {
      if (preview.dataset.layered) return;
      const img = preview.querySelector('img');
      if (!img) return;
      preview.dataset.layered = '1';

      const inner = document.createElement('div');
      inner.className = 'case-preview-inner';

      const parallax = document.createElement('div');
      parallax.className = 'case-preview-parallax';

      const glow = document.createElement('div');
      glow.className = 'case-preview-glow';

      const link = preview.querySelector('a');
      if (link) {
        link.replaceWith(inner);
        inner.appendChild(link);
        img.replaceWith(parallax);
        parallax.appendChild(img);
      } else {
        img.replaceWith(inner);
        inner.appendChild(parallax);
        parallax.appendChild(img);
      }
      preview.appendChild(glow);
    });
  }

  // Reduced motion: clear inline props and ensure immediate visibility
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set(
      '.hero-title, .hero-bio, .hero-actions, .status-pill, .avatar-wrap, .case-study, .stack-item, .heatmap-card, .human-media-card, .human-text > p, .human-quote, .footer-colophon a',
      { clearProps: 'all', opacity: 1 }
    );
  });

  // Desktop: fine pointer + motion allowed
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const ac = new AbortController();
    const sig = { signal: ac.signal };

    const ctx = gsap.context(() => {
      prepareCasePreviews();

      // A. Navigation: magnetic links + scroll border state
      document.querySelectorAll('.nav-mark, .nav-link').forEach((el) => {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
          const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
          xTo(Math.max(-6, Math.min(6, dx)));
          yTo(Math.max(-4, Math.min(4, dy)));
        }, sig);
        el.addEventListener('pointerleave', () => {
          xTo(0);
          yTo(0);
        }, sig);
      });

      const navWrap = document.querySelector('.nav-wrap');
      if (navWrap && ScrollTrigger) {
        ScrollTrigger.create({
          start: 'top -40',
          onEnter: () => navWrap.classList.add('scrolled'),
          onLeaveBack: () => navWrap.classList.remove('scrolled')
        });
      }

      // B. Hero: coordinated entrance + masked word reveal + idle/pointer avatar
      const heroTitle = document.querySelector('.hero-title');
      if (heroTitle && !heroTitle.dataset.splitDone) {
        heroTitle.dataset.splitDone = '1';
        const words = heroTitle.textContent.trim().split(/\s+/);
        heroTitle.innerHTML = words
          .map((w) => `<span class="word-mask" style="display:inline-block;overflow:hidden;vertical-align:top;"><span class="word-inner" style="display:inline-block;">${w}</span></span>`)
          .join(' ');
      }

      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const wordInners = document.querySelectorAll('.hero-title .word-inner');
      if (wordInners.length) {
        heroTl.from(wordInners, {
          y: 48,
          opacity: 0,
          duration: 0.75,
          stagger: 0.045,
          ease: 'power4.out',
          clearProps: 'transform,opacity'
        }, 0.1);
      }

      const heroBio = document.querySelector('.hero-bio');
      if (heroBio) {
        heroTl.from(heroBio.querySelectorAll('p'), {
          y: 18,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          clearProps: 'transform,opacity'
        }, 0.35);
      }

      const heroActions = document.querySelectorAll('.hero-actions .reach-row, .hero-actions .resume-row, .hero-actions .status-pill');
      if (heroActions.length) {
        heroTl.from(heroActions, {
          y: 14,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          clearProps: 'transform,opacity'
        }, 0.55);
      }

      const avatarWrap = document.querySelector('.avatar-wrap');
      if (avatarWrap) {
        heroTl.from(avatarWrap, {
          scale: 0.9,
          opacity: 0,
          duration: 0.65,
          ease: 'back.out(1.4)',
          clearProps: 'transform,opacity'
        }, 0.25);

        gsap.to(avatarWrap, {
          y: -5,
          rotation: 1,
          duration: 4.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });

        const avatarBox = avatarWrap.querySelector('.avatar-canvas-container');
        if (avatarBox) {
          const ax = gsap.quickTo(avatarBox, 'x', { duration: 0.4, ease: 'power3.out' });
          const ay = gsap.quickTo(avatarBox, 'y', { duration: 0.4, ease: 'power3.out' });
          const ar = gsap.quickTo(avatarBox, 'rotation', { duration: 0.4, ease: 'power3.out' });
          avatarWrap.addEventListener('pointermove', (e) => {
            const r = avatarWrap.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            ax(nx * 10);
            ay(ny * 8);
            ar(nx * 2);
          }, sig);
          avatarWrap.addEventListener('pointerleave', () => {
            ax(0);
            ay(0);
            ar(0);
          }, sig);
        }
      }

      // C. Selected Work: independent transform layers
      // Outer .case-preview -> rotationX/rotationY
      // Inner .case-preview-inner -> cursor x/y
      // .case-preview-parallax -> ScrollTrigger yPercent
      // img -> hover scale (base 1.07 -> 1.12)
      document.querySelectorAll('.case-study').forEach((card) => {
        if (ScrollTrigger) {
          gsap.from(card, {
            y: 40,
            scale: 0.97,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true
            }
          });
        }

        const preview = card.querySelector('.case-preview');
        const inner = card.querySelector('.case-preview-inner');
        const parallax = card.querySelector('.case-preview-parallax');
        const img = card.querySelector('.case-preview img');
        const meta = card.querySelector('.case-meta');
        const links = card.querySelectorAll('.case-links .text-link');

        if (parallax && ScrollTrigger) {
          gsap.fromTo(parallax,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: preview,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8
              }
            }
          );
        }

        if (img) gsap.set(img, { scale: 1.07 });

        if (preview && inner) {
          preview.style.transformPerspective = '900px';
          const rx = gsap.quickTo(preview, 'rotationX', { duration: 0.4, ease: 'power3.out' });
          const ry = gsap.quickTo(preview, 'rotationY', { duration: 0.4, ease: 'power3.out' });
          const ix = gsap.quickTo(inner, 'x', { duration: 0.4, ease: 'power3.out' });
          const iy = gsap.quickTo(inner, 'y', { duration: 0.4, ease: 'power3.out' });

          preview.addEventListener('pointermove', (e) => {
            const r = preview.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            rx(-ny * 6);
            ry(nx * 6);
            ix(nx * 10);
            iy(ny * 8);
            preview.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
            preview.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
          }, sig);

          preview.addEventListener('pointerenter', () => {
            if (img) gsap.to(img, { scale: 1.12, duration: 0.45, ease: 'power3.out' });
            if (meta) gsap.to(meta, { x: 4, duration: 0.3, ease: 'power2.out' });
            if (links.length) gsap.to(links, { x: 4, stagger: 0.03, duration: 0.3, ease: 'power2.out' });
          }, sig);

          preview.addEventListener('pointerleave', () => {
            rx(0);
            ry(0);
            ix(0);
            iy(0);
            if (img) gsap.to(img, { scale: 1.07, duration: 0.45, ease: 'power3.out' });
            if (meta) gsap.to(meta, { x: 0, duration: 0.3, ease: 'power2.out' });
            if (links.length) gsap.to(links, { x: 0, duration: 0.3, ease: 'power2.out' });
          }, sig);
        }
      });

      // D. Stack & Ecosystem: staggered entrance + proximity field
      const stackStrip = document.querySelector('.stack-strip');
      if (stackStrip) {
        const items = Array.from(stackStrip.querySelectorAll('.stack-item'));
        if (ScrollTrigger && items.length) {
          gsap.from(items, {
            y: 16,
            opacity: 0,
            duration: 0.45,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: stackStrip,
              start: 'top 88%',
              once: true
            }
          });
        }

        const itemControllers = items.map((item) => ({
          el: item,
          yTo: gsap.quickTo(item, 'y', { duration: 0.28, ease: 'power2.out' }),
          sTo: gsap.quickTo(item, 'scale', { duration: 0.28, ease: 'power2.out' })
        }));

        stackStrip.addEventListener('pointermove', (e) => {
          itemControllers.forEach(({ el, yTo, sTo }) => {
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
            const influence = Math.max(0, 1 - dist / 140);
            yTo(-influence * 4);
            sTo(1 + influence * 0.04);
          });
        }, sig);

        stackStrip.addEventListener('pointerleave', () => {
          itemControllers.forEach(({ yTo, sTo }) => {
            yTo(0);
            sTo(1);
          });
        }, sig);
      }

      // E. GitHub Activity
      const heatmap = document.querySelector('.heatmap-card');
      if (heatmap && ScrollTrigger) {
        gsap.from(heatmap, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: heatmap,
            start: 'top 88%',
            once: true
          }
        });
      }

      // F. Human section: digital desk cards (3D tilt + bounded pointer drag + reset)
      if (ScrollTrigger) {
        document.querySelectorAll('.human-text > p, .human-quote').forEach((el) => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true
            }
          });
        });

        document.querySelectorAll('.human-media-grid').forEach((grid) => {
          const cards = grid.querySelectorAll('.human-media-card');
          if (!cards.length) return;
          gsap.from(cards, {
            y: 30,
            scale: 0.93,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: grid,
              start: 'top 88%',
              once: true
            }
          });
        });
      }

      document.querySelectorAll('.human-media-grid').forEach((grid) => {
        const cards = grid.querySelectorAll('.human-media-card');
        if (!cards.length) return;

        let resetBtn = grid.nextElementSibling;
        if (!resetBtn || !resetBtn.classList.contains('desk-reset-btn')) {
          resetBtn = document.createElement('button');
          resetBtn.type = 'button';
          resetBtn.className = 'desk-reset-btn';
          resetBtn.textContent = 'reset desk';
          resetBtn.hidden = true;
          grid.insertAdjacentElement('afterend', resetBtn);
        }

        resetBtn.addEventListener('click', () => {
          gsap.to(cards, { x: 0, y: 0, rotation: 0, duration: 0.5, stagger: 0.04, ease: 'back.out(1.4)' });
          resetBtn.hidden = true;
        }, sig);

        cards.forEach((card) => {
          card.classList.add('is-draggable');
          card.style.transformPerspective = '900px';
          const rx = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power3.out' });
          const ry = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power3.out' });

          let dragging = false;
          let startX = 0;
          let startY = 0;
          let moved = false;

          card.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            dragging = true;
            moved = false;
            startX = e.clientX - (gsap.getProperty(card, 'x') || 0);
            startY = e.clientY - (gsap.getProperty(card, 'y') || 0);
            card.classList.add('is-dragging');
            card.setPointerCapture(e.pointerId);
          }, sig);

          card.addEventListener('pointermove', (e) => {
            if (dragging) {
              const dx = Math.max(-28, Math.min(28, e.clientX - startX));
              const dy = Math.max(-20, Math.min(20, e.clientY - startY));
              if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
              gsap.set(card, { x: dx, y: dy });
              resetBtn.hidden = false;
              return;
            }
            const r = card.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            rx(-ny * 5);
            ry(nx * 5);
          }, sig);

          const endDrag = (e) => {
            if (!dragging) return;
            dragging = false;
            card.classList.remove('is-dragging');
            if (moved && card.tagName === 'A') {
              const prevent = (ev) => { ev.preventDefault(); };
              card.addEventListener('click', prevent, { once: true });
            }
            if (card.hasPointerCapture && card.hasPointerCapture(e.pointerId)) {
              card.releasePointerCapture(e.pointerId);
            }
            gsap.to(card, { x: 0, y: 0, duration: 0.55, ease: 'back.out(1.4)' });
          };

          card.addEventListener('pointerup', endDrag, sig);
          card.addEventListener('pointercancel', endDrag, sig);
          card.addEventListener('pointerleave', () => {
            if (!dragging) {
              rx(0);
              ry(0);
            }
          }, sig);
        });
      });

      // G. Footer: divider draw + staggered links
      const footerLine = document.querySelector('footer .hairline');
      if (footerLine && ScrollTrigger) {
        gsap.from(footerLine, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: footerLine,
            start: 'top 95%',
            once: true
          }
        });
      }

      const footerLinks = document.querySelectorAll('.footer-colophon a');
      if (footerLinks.length && ScrollTrigger) {
        gsap.from(footerLinks, {
          y: 10,
          opacity: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: 'footer',
            start: 'top 94%',
            once: true
          }
        });
      }
    });

    return () => {
      ac.abort();
      ctx.revert();
    };
  });

  // Mobile / Touch: clean scroll reveals without 3D tilt, dragging, or magnetic cursor
  mm.add('(prefers-reduced-motion: no-preference) and (hover: none)', () => {
    const ctx = gsap.context(() => {
      if (ScrollTrigger) {
        document.querySelectorAll('.case-study, .human-text > p, .human-quote, .heatmap-card').forEach((el) => {
          gsap.from(el, {
            y: 18,
            opacity: 0,
            duration: 0.5,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true
            }
          });
        });
      }
    });
    return () => ctx.revert();
  });
})();
