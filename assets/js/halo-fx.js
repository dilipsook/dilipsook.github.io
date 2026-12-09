/* ==========================================================================
   DILIP KUMAR PORTFOLIO — HALO LUMINOUS FX, DEFERRED MEDIA & SERVICE WORKER
   144Hz GPU-composited Halo cursor aura, idle media hydration, & Edge cache
   ========================================================================== */

(function initHaloEngine() {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Desktop 144Hz Mouse-Following Ambient Halo Aura
  // --------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    if (isFinePointer) {
      const aura = document.createElement('div');
      aura.className = 'halo-cursor-aura';
      aura.setAttribute('aria-hidden', 'true');
      document.body.appendChild(aura);

      let targetX = -200;
      let targetY = -200;
      let currentX = -200;
      let currentY = -200;
      let rafRunning = false;
      let isVisible = false;

      function lerp(a, b, t) {
        return a + (b - a) * t;
      }

      function animateAura() {
        currentX = lerp(currentX, targetX, 0.22);
        currentY = lerp(currentY, targetY, 0.22);
        aura.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;

        if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
          requestAnimationFrame(animateAura);
        } else {
          rafRunning = false;
        }
      }

      window.addEventListener('mousemove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!isVisible) {
          currentX = targetX;
          currentY = targetY;
          isVisible = true;
          aura.classList.add('is-visible');
        }
        if (!rafRunning) {
          rafRunning = true;
          requestAnimationFrame(animateAura);
        }
      }, { passive: true });

      document.addEventListener('mouseleave', () => {
        isVisible = false;
        aura.classList.remove('is-visible');
      }, { passive: true });

      const interactiveSelector = 'a, button, .project-card, .pillar-card, .metric-card, .cert-card, input[type="range"]';
      document.addEventListener('mouseover', (e) => {
        if (e.target && e.target.closest(interactiveSelector)) {
          aura.classList.add('is-active');
        } else {
          aura.classList.remove('is-active');
        }
      }, { passive: true });
    }
  });

  // --------------------------------------------------------------------------
  // 2. Post-LCP Lazy Video Hydration (Frees bandwidth for instant First Paint)
  // --------------------------------------------------------------------------
  window.addEventListener('load', () => {
    const hydrateVideo = () => {
      const video = document.querySelector('.holo-universe-video');
      if (!video) return;
      const srcEl = video.querySelector('source[data-src]');
      if (srcEl) {
        srcEl.src = srcEl.getAttribute('data-src');
        srcEl.removeAttribute('data-src');
        video.load();
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(hydrateVideo, { timeout: 1500 });
    } else {
      setTimeout(hydrateVideo, 350);
    }

    // ------------------------------------------------------------------------
    // 3. Register Edge-Cache Service Worker for Sub-50ms Repeat Loads
    // ------------------------------------------------------------------------
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js?v=20261209-halo-v1').catch(() => {});
    }
  });
})();
