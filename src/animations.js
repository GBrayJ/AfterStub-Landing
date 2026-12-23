import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Staggered Glow Board Tile Drop used when switching focused nights in the hero.
 */
export function animateBoardDrop(gridEl) {
  if (!gridEl || prefersReducedMotion()) return;
  const tiles = gridEl.querySelectorAll('.tile');
  if (!tiles.length) return;

  gsap.killTweensOf(tiles);
  gsap.fromTo(
    tiles,
    { y: 14, scale: 0.92, opacity: 0.35 },
    {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.38,
      stagger: { amount: 0.14, from: 'start' },
      ease: 'back.out(1.6)',
      clearProps: 'transform,opacity'
    }
  );
}

/**
 * Quick rubbery stamp pop for primary commits ("I'm in", "Same", "Ask", "Offer seats").
 */
export function animateStamp(el) {
  if (!el || prefersReducedMotion()) return;
  gsap.killTweensOf(el);
  gsap.fromTo(
    el,
    { scale: 1, rotation: 0 },
    {
      keyframes: [
        { scale: 0.88, rotation: -4, duration: 0.09, ease: 'power2.in' },
        { scale: 1.07, rotation: 2, duration: 0.14, ease: 'back.out(2.2)' },
        { scale: 1, rotation: 0, duration: 0.12, ease: 'power2.out' }
      ],
      clearProps: 'transform'
    }
  );
}

/**
 * Initialize all GSAP + ScrollTrigger entrance and scrubbed scroll animations.
 * Safely scoped with gsap.matchMedia() so reduced-motion users see zero spatial motion.
 */
export function initAnimations() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Sleek top stage-beam scroll progress bar (scrubbed 0 -> 1 across document)
    const progressBar = document.querySelector('.scroll-progress');
    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15
        }
      });
    }

    // 2. Hero stage entrance (plays immediately on load, never waits for scroll)
    const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    if (document.querySelector('.hero-title')) {
      heroTl
        .from('.hero-title', {
          y: 42,
          opacity: 0,
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.72,
          clearProps: 'transform,opacity,clipPath'
        })
        .from(
          '.hero-subtitle',
          { y: 24, opacity: 0, duration: 0.54, clearProps: 'transform,opacity' },
          '-=0.42'
        )
        .from(
          '.availability .platform-pill',
          { y: 18, opacity: 0, scale: 0.94, duration: 0.44, stagger: 0.07, clearProps: 'transform,opacity' },
          '-=0.32'
        )
        .from(
          '.hero-actions .pill',
          { y: 18, opacity: 0, scale: 0.94, duration: 0.44, stagger: 0.08, clearProps: 'transform,opacity' },
          '-=0.3'
        );
    }

    if (document.querySelector('.board')) {
      gsap.from('.board', {
        y: 36,
        scale: 0.95,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      gsap.from('.board-grid .tile', {
        y: 26,
        scale: 0.9,
        opacity: 0,
        duration: 0.52,
        stagger: { amount: 0.28, from: 'start' },
        delay: 0.18,
        ease: 'back.out(1.45)',
        clearProps: 'transform,opacity'
      });
    }

    // 3. Hero subtle scrubbed parallax depth as you leave the hero
    if (document.querySelector('.hero') && document.querySelector('.board-wrap')) {
      gsap.to('.board-wrap', {
        y: -48,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });

      gsap.to('.hero-copy', {
        y: 28,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    }

    // 3b. Pinned scroll-scrubbed typography showcase ("Live it. Share it. Keep the stub.")
    const scrubStage = document.querySelector('.scrub-stage');
    if (scrubStage) {
      const inner = scrubStage.querySelector('.scrub-stage__inner');
      const spot = scrubStage.querySelector('.scrub-stage__spot');
      const w1 = scrubStage.querySelector('[data-scrub="w1"]');
      const w2 = scrubStage.querySelector('[data-scrub="w2"]');
      const w3 = scrubStage.querySelector('[data-scrub="w3"]');
      const w4 = scrubStage.querySelector('[data-scrub="w4"]');
      const echoA = scrubStage.querySelector('.scrub-echo--a');
      const echoB = scrubStage.querySelector('.scrub-echo--b');
      const w5 = scrubStage.querySelector('[data-scrub="w5"]');
      const w6 = scrubStage.querySelector('[data-scrub="w6"]');
      const w7 = scrubStage.querySelector('[data-scrub="w7"]');
      const isMobile = window.matchMedia('(max-width: 720px)').matches;

      const storyTl = gsap.timeline({
        scrollTrigger: {
          trigger: inner,
          start: 'top top',
          end: isMobile ? '+=135%' : '+=185%',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1
        }
      });

      storyTl
        // Ambient spotlight expands with the scroll
        .fromTo(
          spot,
          { scale: 0.55, opacity: 0.35 },
          { scale: 1.45, opacity: 1, ease: 'none', duration: 3.4 },
          0
        )
        // Beat 1: "Live it." snaps in
        .from(w1, { xPercent: -45, opacity: 0, rotation: -6, duration: 0.65, ease: 'power3.out' }, 0.05)
        .from(w2, { yPercent: -55, scale: 1.4, opacity: 0, rotation: 8, duration: 0.6, ease: 'back.out(1.8)' }, 0.25)
        // Beat 2: "Share it." slides up with ghost echo words fanning out and snapping shut
        .from(w3, { yPercent: 60, opacity: 0, rotation: 4, duration: 0.6, ease: 'power3.out' }, 0.95)
        .from(w4, { scale: 0.55, opacity: 0, duration: 0.55, ease: 'back.out(2)' }, 1.15)
        .fromTo(
          echoA,
          { xPercent: 0, yPercent: 0, opacity: 0, scale: 1 },
          { xPercent: -26, yPercent: -14, opacity: 0.55, scale: 1.06, duration: 0.38, ease: 'power2.out' },
          1.22
        )
        .fromTo(
          echoB,
          { xPercent: 0, yPercent: 0, opacity: 0, scale: 1 },
          { xPercent: 26, yPercent: 14, opacity: 0.45, scale: 1.06, duration: 0.38, ease: 'power2.out' },
          1.22
        )
        .to([echoA, echoB], { xPercent: 0, yPercent: 0, opacity: 0, scale: 1, duration: 0.38, ease: 'power3.in' }, 1.72)
        // Dim Beats 1 & 2 gently so Beat 3 steals the spotlight
        .to([w1, w2, w3, w4], { opacity: 0.28, scale: 0.92, duration: 0.55, ease: 'power2.out' }, 1.95)
        // Beat 3: "Keep the stub." bursts onto center stage
        .from(w5, { xPercent: -30, opacity: 0, duration: 0.45, ease: 'power3.out' }, 2.05)
        .from(w6, { yPercent: 45, opacity: 0, duration: 0.4, ease: 'power3.out' }, 2.2)
        .from(
          w7,
          { scale: 0.35, rotation: -12, opacity: 0, duration: 0.72, ease: 'back.out(2.1)' },
          2.32
        )
        .to(w7, { rotation: 0, scale: 1.06, duration: 0.32, ease: 'power2.out' }, 3.04)
        // Brief hold before unpinning into #plans
        .to({}, { duration: 0.45 });
    }

    // 4. Section headings wipe & rise crisply into view
    gsap.utils.toArray('.section-head').forEach((head) => {
      const title = head.querySelector('.section-title');
      const lead = head.querySelector('.section-lead');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: head,
          start: 'top 86%',
          once: true
        }
      });

      if (title) {
        tl.from(title, {
          y: 36,
          opacity: 0,
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.62,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath'
        });
      }
      if (lead) {
        tl.from(
          lead,
          { y: 20, opacity: 0, duration: 0.48, ease: 'power2.out', clearProps: 'transform,opacity' },
          '-=0.36'
        );
      }
    });

    // 5. Plans staggered Glow Board cascade (diagonal pop-in!)
    const plansGrid = document.querySelector('.plans-grid');
    if (plansGrid) {
      const planCards = plansGrid.querySelectorAll(':scope > *');
      gsap.from(planCards, {
        y: 44,
        scale: 0.92,
        opacity: 0,
        duration: 0.62,
        stagger: { amount: 0.34, from: 'start' },
        ease: 'back.out(1.25)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: plansGrid,
          start: 'top 84%',
          once: true
        }
      });
    }

    // 6. House Lights night pills stagger in above Stubs
    const houseLights = document.querySelector('.house-lights');
    if (houseLights) {
      gsap.from(houseLights.querySelectorAll('.light-chip'), {
        y: 16,
        scale: 0.9,
        opacity: 0,
        duration: 0.4,
        stagger: 0.045,
        ease: 'back.out(1.5)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: houseLights,
          start: 'top 88%',
          once: true
        }
      });
    }

    // 7. Stub collection fan-in (physical ticket cards landing at slight angles)
    const stubsGrid = document.querySelector('.stubs-grid');
    if (stubsGrid) {
      const stubItems = stubsGrid.querySelectorAll(':scope > *');
      gsap.from(stubItems, {
        y: 52,
        rotation: (i) => (i % 2 === 0 ? -3.5 : 3.5),
        scale: 0.93,
        opacity: 0,
        duration: 0.68,
        stagger: 0.09,
        ease: 'back.out(1.3)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: stubsGrid,
          start: 'top 84%',
          once: true
        }
      });
    }

    // 8. PhotoMatch Deck Throw + 2x2 film-frame photo grid choreography
    const deckWrap = document.querySelector('.deck-wrap');
    if (deckWrap) {
      gsap.from(deckWrap, {
        x: -36,
        rotation: -3,
        opacity: 0,
        duration: 0.68,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: deckWrap,
          start: 'top 84%',
          once: true
        }
      });

      // Gentle counter-scroll depth between the deck and the album panel
      gsap.to(deckWrap, {
        y: -26,
        ease: 'none',
        scrollTrigger: {
          trigger: '#photos',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.9
        }
      });
    }

    const albumPanel = document.querySelector('.album-panel');
    if (albumPanel) {
      gsap.from(albumPanel, {
        x: 32,
        opacity: 0,
        duration: 0.62,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: albumPanel,
          start: 'top 84%',
          once: true
        }
      });

      gsap.from(albumPanel.querySelectorAll('.album-shot'), {
        scale: 0.88,
        y: 22,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'back.out(1.4)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: albumPanel,
          start: 'top 78%',
          once: true
        }
      });
    }

    // 9. Share Card dramatic 3D scrubbed entry (animates outer .share-stage so Foil Tilt stays clean!)
    const shareStage = document.querySelector('.share-stage');
    if (shareStage) {
      gsap.from(shareStage, {
        rotationY: -22,
        rotationX: 12,
        scale: 0.86,
        y: 44,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: shareStage,
          start: 'top 85%',
          once: true
        }
      });

      gsap.to(shareStage, {
        y: -30,
        ease: 'none',
        scrollTrigger: {
          trigger: '#cards',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    }

    const builderControls = document.querySelector('.builder-controls');
    if (builderControls) {
      gsap.from(builderControls.querySelectorAll('.control-group, .reward-tile'), {
        y: 22,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: builderControls,
          start: 'top 84%',
          once: true
        }
      });
    }

    // 10. Waitlist notched stub scrubbed rise & settle
    const subscribeStub = document.querySelector('.subscribe-stub');
    if (subscribeStub) {
      gsap.fromTo(
        subscribeStub,
        { y: 54, scale: 0.94, opacity: 0.4 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: subscribeStub,
            start: 'top 95%',
            end: 'top 58%',
            scrub: 0.7
          }
        }
      );
    }

    // Refresh ScrollTrigger positions once fonts finish loading
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }
  });
}
