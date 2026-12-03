// motion.js - GSAP Motion Redesign for whysooraj
(function () {
  'use strict';

  if (typeof window.gsap === 'undefined') return;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  // Reduced motion: ensure everything is visible with zero ambient/tilt motion
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.hero-title, .hero-bio, .hero-actions, .status-pill, .avatar-wrap, .case-study, .stack-item, .heatmap-card, .human-media-card, .human-text > p, .human-quote', {
      clearProps: 'all',
      opacity: 1
    });
  });

  // Full expressive motion for fine-pointer desktop
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const ctx = gsap.context(() => {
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
        });
        el.addEventListener('pointerleave', () => {
          xTo(0);
          yTo(0);
        });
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

        // Idle float
        gsap.to(avatarWrap, {
          y: -5,
          rotation: 1,
          duration: 4.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });

        // Pointer tracking on avatar container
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
          });
          avatarWrap.addEventListener('pointerleave', () => {
            ax(0);
            ay(0);
            ar(0);
          });
        }
      }

      // C. Selected Work: scroll entrance, 3D tilt (outer), parallax (inner img)
      if (ScrollTrigger) {
        document.querySelectorAll('.case-study').forEach((card, idx) => {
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

          const img = card.querySelector('.case-preview img');
          if (img) {
            gsap.fromTo(img,
              { yPercent: -6, scale: 1.07 },
              {
                yPercent: 6,
                scale: 1.07,
                ease: 'none',
                scrollTrigger: {
                  trigger: img.parentElement,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.8
                }
              }
            );
          }
        });
      }

      document.querySelectorAll('.case-preview').forEach((preview) => {
        preview.style.transformPerspective = '900px';
        const rx = gsap.quickTo(preview, 'rotationX', { duration: 0.4, ease: 'power3.out' });
        const ry = gsap.quickTo(preview, 'rotationY', { duration: 0.4, ease: 'power3.out' });
        preview.addEventListener('pointermove', (e) => {
          const r = preview.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          rx(-ny * 6);
          ry(nx * 6);
        });
        preview.addEventListener('pointerleave', () => {
          rx(0);
          ry(0);
        });
      });

      // D. Stack & Ecosystem: staggered entrance + quickTo hover
      const stackStrip = document.querySelector('.stack-strip');
      if (stackStrip && ScrollTrigger) {
        gsap.from(stackStrip.querySelectorAll('.stack-item'), {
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

      // F. Human section: digital desk cards (3D tilt + pointer drag with spring settle)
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

      document.querySelectorAll('.human-media-card').forEach((card) => {
        card.style.transformPerspective = '900px';
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power3.out' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power3.out' });
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          rx(-ny * 5);
          ry(nx * 5);
        });
        card.addEventListener('pointerleave', () => {
          rx(0);
          ry(0);
        });
      });

      // G. Footer: staggered links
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

    return () => ctx.revert();
  });

  // Mobile / Touch: clean scroll reveals without 3D tilt or magnetic cursor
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
