import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/legal.css';
import { initSmsOptInDemo } from './sms-opt-in.js';

initSmsOptInDemo();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const path = window.location.pathname;

// /download route: bring the Coming to badges into view and highlight them
if (path === '/download' || path === '/download/') {
  document.title = 'Download Afterstub — Coming to iPhone & Android';
  const badges = document.getElementById('download');
  if (badges) {
    badges.classList.add('is-highlighted');
    requestAnimationFrame(() => {
      badges.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center'
      });
    });
  }
}

// /e/<event-id> route: show generic invite fallback without altering path or query string
if (/^\/e\/.+/.test(path)) {
  document.title = 'Event Invitation — Afterstub';
  const banner = document.getElementById('invite-banner');
  const copyBtn = document.getElementById('copy-invite-btn');
  const copyStatus = document.getElementById('copy-invite-status');

  if (banner) {
    banner.hidden = false;
  }

  if (copyBtn && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      const inviteUrl = window.location.href;
      try {
        await navigator.clipboard.writeText(inviteUrl);
        copyStatus.textContent = 'Invite link copied';
      } catch {
        copyStatus.textContent = 'Copy the URL from your address bar';
      }
    });
  }
}

// Scroll-driven reveal fallback for browsers without native view() timeline support
const supportsScrollTimeline =
  typeof CSS !== 'undefined' &&
  CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

if (!supportsScrollTimeline && !prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-fallback-hidden');
          entry.target.classList.add('reveal-fallback-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  for (const el of revealTargets) {
    el.classList.add('reveal-fallback-hidden');
    observer.observe(el);
  }
}
