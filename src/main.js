import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/rethink-sans/wght.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/legal.css';

import {
  FEED_NIGHTS,
  FRIENDS,
  MEETING_SPOTS,
  PALETTES,
  PHOTOMATCH_CARDS,
  SHARE_CARD_DATA
} from './data/nights.js';
import { animateBoardDrop, animateStamp, initAnimations } from './animations.js';
import { hydrateScenes, paintSceneCanvas } from './scene-art.js';
import { initSmsOptInDemo } from './sms-opt-in.js';

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => motionQuery.matches;

// Hydrate all static drawn <canvas data-scene="..."> elements
hydrateScenes(document);

// Keep SMS opt-in interactive walkthrough working on /sms-opt-in
initSmsOptInDemo();

// ---------- Toast Helper ----------
let toastTimer = null;
let undoHandler = null;

function showToast(message, onUndo = null) {
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  const undoBtn = document.getElementById('toast-undo');
  if (!toast || !toastText || !undoBtn) return;

  toastText.textContent = message;
  undoHandler = onUndo;
  undoBtn.hidden = !onUndo;
  toast.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
    undoHandler = null;
  }, onUndo ? 5000 : 2800);
}

const toastUndoBtn = document.getElementById('toast-undo');
if (toastUndoBtn) {
  toastUndoBtn.addEventListener('click', () => {
    if (typeof undoHandler === 'function') {
      undoHandler();
    }
    const toast = document.getElementById('toast');
    if (toast) toast.hidden = true;
    undoHandler = null;
  });
}

function triggerStamp(el) {
  animateStamp(el);
}

function avatarEl(key) {
  const f = FRIENDS[key] || FRIENDS.Y;
  const span = document.createElement('span');
  const cls = key === 'M' ? 'maya' : key === 'T' ? 'theo' : key === 'S' ? 'sam' : key === 'J' ? 'jules' : 'you';
  span.className = `avatar avatar--${cls}`;
  span.textContent = f.initial;
  return span;
}

function formatNames(keys) {
  const list = keys.map((k) => FRIENDS[k]?.name || k);
  if (list.length <= 2) return list.join(' and ');
  if (list.length === 3) return `${list[0]}, ${list[1]} and ${list[2]}`;
  return `${list[0]}, ${list[1]} and ${list.length - 2} more`;
}

// ---------- House Lights Palette Controller ----------
function setPalette(name) {
  const paletteName = PALETTES[name] ? name : 'pink';
  document.documentElement.dataset.palette = paletteName;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', PALETTES[paletteName][0]);
  }
}

// ---------- Route handlers (/download and /e/<event-id>) ----------
const path = window.location.pathname;

if (path === '/download' || path === '/download/') {
  document.title = 'Download Afterstub — Coming to iPhone & Android';
  const badges = document.getElementById('download');
  if (badges) {
    badges.classList.add('is-highlighted');
    requestAnimationFrame(() => {
      badges.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center'
      });
    });
  }
}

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

// ---------- Hero Living Glow Board ----------
(function initHeroBoard() {
  const grid = document.getElementById('board-grid');
  if (!grid) return;

  const heroSwipe = document.getElementById('board-hero-swipe');
  const heroCanvas = document.getElementById('board-hero-canvas');
  const altCanvas = document.getElementById('board-alt-canvas');
  const nextCanvas = document.getElementById('board-next-canvas');
  const segsWrap = document.getElementById('board-segs');
  const whoAvatars = document.getElementById('board-who-avatars');
  const whoNames = document.getElementById('board-who-names');
  const whoLine = document.getElementById('board-who-line');
  const heroName = document.getElementById('board-hero-name');
  const daysName = document.getElementById('board-days-name');
  const daysNum = document.getElementById('board-days-num');
  const altLabel = document.getElementById('board-alt-label');
  const quoteText = document.getElementById('board-quote-text');
  const quoteBy = document.getElementById('board-quote-by');
  const sameBtn = document.getElementById('board-same-btn');
  const sameLabel = document.getElementById('board-same-label');
  const nextWhy = document.getElementById('board-next-why');
  const nextName = document.getElementById('board-next-name');
  const nextAvatars = document.getElementById('board-next-avatars');
  const pairText = document.getElementById('board-pair-text');
  const pairAvatars = document.getElementById('board-pair-avatars');
  const askText = document.getElementById('board-ask-text');
  const askBtns = document.getElementById('board-ask-btns');
  const lightChips = [...document.querySelectorAll('[data-night-index]')];
  const prevBtn = document.getElementById('board-prev');
  const nextBtn = document.getElementById('board-next');

  let activeIndex = 0;
  const sameState = {};
  const askState = {};

  function renderNight(index, animateDrop = true) {
    activeIndex = (index + FEED_NIGHTS.length) % FEED_NIGHTS.length;
    const n = FEED_NIGHTS[activeIndex];

    setPalette(n.palette);
    grid.dataset.layout = n.layout;

    if (animateDrop) {
      animateBoardDrop(grid);
    }

    paintSceneCanvas(heroCanvas, n.heroScene, n.palette, activeIndex + 1);
    paintSceneCanvas(altCanvas, n.altScene, n.palette, activeIndex + 11);
    paintSceneCanvas(nextCanvas, n.nextScene, n.nextPalette, activeIndex + 21);

    if (segsWrap) {
      [...segsWrap.children].forEach((seg, i) => {
        seg.classList.toggle('board-seg--on', i === activeIndex);
      });
    }

    if (whoAvatars) {
      whoAvatars.replaceChildren(...n.who.map(avatarEl));
    }
    if (whoNames) whoNames.textContent = formatNames(n.who);
    if (whoLine) whoLine.textContent = `${n.venue}, ${n.date}`;
    if (heroName) heroName.textContent = n.name;
    if (daysName) daysName.textContent = n.nextName;
    if (daysNum) daysNum.textContent = String(n.nextDays);
    if (altLabel) altLabel.textContent = `${n.altBy}'s photo`;
    if (quoteText) quoteText.textContent = n.quote;
    if (quoteBy) quoteBy.textContent = n.quoteBy;

    const saidSame = Boolean(sameState[n.id]);
    if (sameBtn) sameBtn.setAttribute('aria-pressed', saidSame ? 'true' : 'false');
    if (sameLabel) sameLabel.textContent = saidSame ? 'same, sent' : 'tap for same';

    if (nextWhy) nextWhy.textContent = n.nextWhy;
    if (nextName) nextName.textContent = n.nextName;
    if (nextAvatars) nextAvatars.replaceChildren(...n.nextWho.map(avatarEl));

    if (pairText) pairText.textContent = `You and ${n.pairName}: ${n.pairCount} shows together`;
    const pairKey = n.pairName === 'Maya' ? 'M' : n.pairName === 'Theo' ? 'T' : n.pairName === 'Sam' ? 'S' : 'J';
    if (pairAvatars) pairAvatars.replaceChildren(avatarEl('Y'), avatarEl(pairKey));

    if (askText) askText.textContent = `${n.askBy}: ${n.askText}`;
    if (askBtns) {
      const picked = askState[n.id];
      const buttons = n.askChoices.map((label, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = picked === idx ? 'mini-pill mini-pill--on' : 'mini-pill';
        btn.textContent = label;
        btn.setAttribute('aria-pressed', picked === idx ? 'true' : 'false');
        btn.addEventListener('click', () => {
          askState[n.id] = idx;
          renderNight(activeIndex, false);
          triggerStamp(btn);
          showToast(`Sent "${label}" to ${n.askBy}`);
        });
        return btn;
      });
      askBtns.replaceChildren(...buttons);
    }

    for (const chip of lightChips) {
      const isCurrent = Number(chip.dataset.nightIndex) === activeIndex;
      chip.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    }
  }

  for (const chip of lightChips) {
    chip.addEventListener('click', () => {
      renderNight(Number(chip.dataset.nightIndex), true);
    });
  }

  prevBtn?.addEventListener('click', () => renderNight(activeIndex - 1, true));
  nextBtn?.addEventListener('click', () => renderNight(activeIndex + 1, true));

  sameBtn?.addEventListener('click', () => {
    const n = FEED_NIGHTS[activeIndex];
    sameState[n.id] = !sameState[n.id];
    const on = sameState[n.id];
    sameBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (sameLabel) sameLabel.textContent = on ? 'same, sent' : 'tap for same';
    triggerStamp(sameBtn);
    if (on) {
      showToast(`Sent "same" to ${n.quoteBy}`);
    }
  });

  // Pointer swipe left/right on the hero photo tile
  if (heroSwipe) {
    let startX = 0;
    let dragging = false;

    heroSwipe.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      startX = e.clientX;
      dragging = true;
    });

    heroSwipe.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 48) {
        renderNight(dx < 0 ? activeIndex + 1 : activeIndex - 1, true);
      }
    });

    heroSwipe.addEventListener('pointercancel', () => {
      dragging = false;
    });
  }

  renderNight(0, false);
})();

// ---------- Section 2: Plans With Friends ----------
(function initPlans() {
  // "I'm in" Stamp toggle
  const imInBtn = document.getElementById('plan-im-in-btn');
  const goingAvatars = document.getElementById('plan-going-avatars');
  const goingCount = document.getElementById('plan-going-count');
  let imIn = false;

  imInBtn?.addEventListener('click', () => {
    imIn = !imIn;
    imInBtn.setAttribute('aria-pressed', imIn ? 'true' : 'false');
    imInBtn.textContent = imIn ? "You're in" : "I'm in";
    triggerStamp(imInBtn);

    if (goingAvatars) {
      goingAvatars.replaceChildren(
        avatarEl('M'),
        avatarEl('T'),
        ...(imIn ? [avatarEl('Y')] : [])
      );
    }
    if (goingCount) {
      goingCount.textContent = imIn ? 'You, Maya and Theo going' : '2 friends going';
    }
    showToast(imIn ? "You're in. Maya and Theo can see you." : 'Taken off your plans');
  });

  // Rides with friends interactive flow
  const rideBtns = [...document.querySelectorAll('[data-ride-mode]')];
  const needPanel = document.getElementById('ride-panel-need');
  const drivePanel = document.getElementById('ride-panel-drive');

  for (const btn of rideBtns) {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.rideMode;
      for (const b of rideBtns) {
        b.setAttribute('aria-pressed', b.dataset.rideMode === mode ? 'true' : 'false');
      }
      if (needPanel) needPanel.hidden = mode !== 'need';
      if (drivePanel) drivePanel.hidden = mode !== 'drive';
    });
  }

  const rideOpen = document.getElementById('ride-state-open');
  const rideConfirmed = document.getElementById('ride-state-confirmed');
  const rideAskBtn = document.getElementById('ride-ask-btn');
  const rideAskNote = document.getElementById('ride-ask-note');
  const rideCancelBtn = document.getElementById('ride-cancel-btn');
  let rideTimer = null;

  rideAskBtn?.addEventListener('click', () => {
    if (rideAskBtn.disabled) return;
    rideAskBtn.disabled = true;
    rideAskBtn.textContent = 'Asked';
    if (rideAskNote) rideAskNote.textContent = 'Waiting for Theo to say yes…';
    triggerStamp(rideAskBtn);
    showToast('Asked Theo for a ride');

    clearTimeout(rideTimer);
    rideTimer = setTimeout(() => {
      if (rideOpen) rideOpen.hidden = true;
      if (rideConfirmed) rideConfirmed.hidden = false;
      showToast('Theo said yes');
    }, 850);
  });

  rideCancelBtn?.addEventListener('click', () => {
    clearTimeout(rideTimer);
    if (rideConfirmed) rideConfirmed.hidden = true;
    if (rideOpen) rideOpen.hidden = false;
    if (rideAskBtn) {
      rideAskBtn.disabled = false;
      rideAskBtn.textContent = 'Ask';
    }
    if (rideAskNote) rideAskNote.textContent = 'Tap Ask to grab a seat with Theo.';
    showToast("We'll let Theo know");
  });

  // Driving flow (uncapped seat stepper starting at 1 + offer)
  const seatMinusBtn = document.getElementById('seat-minus-btn');
  const seatPlusBtn = document.getElementById('seat-plus-btn');
  const seatInput = document.getElementById('seat-count-input');
  const seatUnitLabel = document.getElementById('seat-unit-label');
  const driveForm = document.getElementById('drive-state-form');
  const driveActive = document.getElementById('drive-state-active');
  const driveOfferBtn = document.getElementById('drive-offer-btn');
  const driveEditBtn = document.getElementById('drive-edit-btn');
  const driveSeatsLabel = document.getElementById('drive-seats-label');
  let seatCount = 1;

  function setSeatCount(value) {
    const parsed = Math.max(1, Math.floor(Number(value) || 1));
    seatCount = parsed;
    if (seatInput) {
      seatInput.value = String(seatCount);
      seatInput.style.width = `${Math.max(2, String(seatCount).length + 0.6)}ch`;
    }
    if (seatUnitLabel) seatUnitLabel.textContent = seatCount === 1 ? 'seat' : 'seats';
    if (seatMinusBtn) seatMinusBtn.disabled = seatCount <= 1;
  }

  seatMinusBtn?.addEventListener('click', () => {
    setSeatCount(seatCount - 1);
    triggerStamp(seatMinusBtn);
  });

  seatPlusBtn?.addEventListener('click', () => {
    setSeatCount(seatCount + 1);
    triggerStamp(seatPlusBtn);
  });

  seatInput?.addEventListener('input', () => {
    const raw = seatInput.value.replace(/\D/g, '');
    if (raw === '') return;
    const next = Math.max(1, parseInt(raw, 10));
    seatCount = next;
    seatInput.style.width = `${Math.max(2, String(seatCount).length + 0.6)}ch`;
    if (seatUnitLabel) seatUnitLabel.textContent = seatCount === 1 ? 'seat' : 'seats';
    if (seatMinusBtn) seatMinusBtn.disabled = seatCount <= 1;
  });

  seatInput?.addEventListener('blur', () => {
    setSeatCount(seatInput.value);
  });

  driveOfferBtn?.addEventListener('click', () => {
    setSeatCount(seatInput ? seatInput.value : seatCount);
    if (driveSeatsLabel) driveSeatsLabel.textContent = `${seatCount} of ${seatCount} open`;
    if (driveForm) driveForm.hidden = true;
    if (driveActive) driveActive.hidden = false;
    triggerStamp(driveOfferBtn);
    showToast(`Friends going can see your ${seatCount} ${seatCount === 1 ? 'seat' : 'seats'}`);
  });

  driveEditBtn?.addEventListener('click', () => {
    if (driveActive) driveActive.hidden = true;
    if (driveForm) driveForm.hidden = false;
  });

  setSeatCount(1);

  // Mini Friends Map widget (day strip + venue pins + share toggle)
  const fmapBtns = [...document.querySelectorAll('[data-fmap-day]')];
  const fmapPinA = document.getElementById('fmap-pin-a');
  const fmapPinALabel = document.getElementById('fmap-pin-a-label');
  const fmapPinB = document.getElementById('fmap-pin-b');
  const fmapPinBLabel = document.getElementById('fmap-pin-b-label');
  const fmapSummary = document.getElementById('fmap-summary');
  const fmapShareBtn = document.getElementById('fmap-share-btn');

  const fmapData = {
    tonight: {
      summary: 'Maya and Theo are heading to Pier 40 tonight.',
      a: { show: 'Pier 40 · Mirrorhall', friends: ['M', 'T'] },
      b: { show: 'Union Room · Solar Choir', sug: true }
    },
    fri: {
      summary: 'Sam and Jules are going to Coral Static on Friday.',
      a: { show: 'Union Room · Coral Static', friends: ['S', 'J'] },
      b: { show: 'Alder Hall · Velour Engine', sug: true }
    },
    sat: {
      summary: 'No plans yet — here is a show you might like.',
      a: null,
      b: { show: 'Pier 40 · Owl Parade', sug: true }
    }
  };

  let fmapDay = 'tonight';
  let fmapSharing = false;

  function renderFmap() {
    const info = fmapData[fmapDay] || fmapData.tonight;
    if (fmapSummary) fmapSummary.textContent = info.summary;

    if (fmapPinA && fmapPinALabel) {
      if (info.a) {
        fmapPinA.hidden = false;
        const avs = document.createElement('span');
        avs.className = 'avatars';
        avs.setAttribute('aria-hidden', 'true');
        const keys = fmapDay === 'tonight' && fmapSharing ? [...info.a.friends, 'Y'] : info.a.friends;
        avs.append(...keys.map(avatarEl));
        const label = document.createElement('span');
        label.textContent = info.a.show;
        fmapPinALabel.replaceChildren(avs, label);
      } else {
        fmapPinA.hidden = true;
      }
    }

    if (fmapPinB && fmapPinBLabel) {
      fmapPinB.hidden = !info.b;
      fmapPinBLabel.textContent = info.b ? info.b.show : '';
    }
  }

  for (const btn of fmapBtns) {
    btn.addEventListener('click', () => {
      fmapDay = btn.dataset.fmapDay || 'tonight';
      for (const b of fmapBtns) {
        b.setAttribute('aria-pressed', b.dataset.fmapDay === fmapDay ? 'true' : 'false');
      }
      renderFmap();
    });
  }

  fmapShareBtn?.addEventListener('click', () => {
    fmapSharing = !fmapSharing;
    fmapShareBtn.setAttribute('aria-pressed', fmapSharing ? 'true' : 'false');
    fmapShareBtn.textContent = fmapSharing ? 'Sharing tonight' : 'Share my place';
    triggerStamp(fmapShareBtn);
    renderFmap();
    showToast(fmapSharing ? 'Friends going tonight can see you at Pier 40' : "You're hidden from the map");
  });

  renderFmap();

  // Meeting spot pin switcher
  const meetBtns = [...document.querySelectorAll('[data-meet-spot]')];
  const meetPin = document.getElementById('meet-pin');
  const meetSummary = document.getElementById('meet-summary');
  const mapCoords = {
    anchor: { x: 318, y: 245 },
    coffee: { x: 452, y: 175 },
    doors: { x: 352, y: 175 }
  };

  for (const btn of meetBtns) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.meetSpot;
      const spot = MEETING_SPOTS[key];
      const pos = mapCoords[key];
      if (!spot || !pos) return;

      for (const b of meetBtns) {
        b.setAttribute('aria-pressed', b.dataset.meetSpot === key ? 'true' : 'false');
      }
      meetPin?.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
      if (meetSummary) {
        meetSummary.textContent = `${spot.note} · ${spot.time}`;
      }
    });
  }

  // Small Talk thread sample composer
  const talkForm = document.getElementById('talk-form');
  const talkInput = document.getElementById('talk-input');
  const talkThread = document.getElementById('talk-thread');

  talkForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = talkInput?.value.trim();
    if (!text || !talkThread) return;

    const row = document.createElement('div');
    row.className = 'talk-msg talk-msg--you';
    const bubble = document.createElement('span');
    bubble.className = 'talk-bubble talk-bubble--hi';
    bubble.textContent = text;
    row.append(avatarEl('Y'), bubble);
    talkThread.append(row);

    // Keep thread compact
    while (talkThread.children.length > 4) {
      talkThread.firstElementChild?.remove();
    }
    talkInput.value = '';
  });
})();

// ---------- Section 3: Interactive Tear-a-Stub ----------
(function initTearDemo() {
  const stub = document.getElementById('tear-stub');
  const btn = document.getElementById('tear-btn');
  if (!stub || !btn) return;

  let torn = false;

  const setTorn = (next) => {
    torn = next;
    stub.classList.toggle('is-torn', torn);
    btn.textContent = torn ? 'Put it back' : 'Keep this stub';
    if (torn) {
      showToast('Mirrorhall is in your stubs', () => setTorn(false));
    }
  };

  btn.addEventListener('click', () => setTorn(!torn));
  stub.addEventListener('click', () => setTorn(!torn));
})();

// ---------- Section 4: PhotoMatch Deck Throw ----------
(function initDeckThrow() {
  const stage = document.getElementById('deck-stage');
  const topCard = document.getElementById('deck-top');
  const underCard = document.getElementById('deck-under');
  const topCanvas = document.getElementById('deck-top-canvas');
  const underCanvas = document.getElementById('deck-under-canvas');
  const topCount = document.getElementById('deck-top-count');
  const topTitle = document.getElementById('deck-top-title');
  const topSub = document.getElementById('deck-top-sub');
  const underCount = document.getElementById('deck-under-count');
  const underTitle = document.getElementById('deck-under-title');
  const underSub = document.getElementById('deck-under-sub');
  const doneEl = document.getElementById('deck-done');
  const doneSummary = document.getElementById('deck-done-summary');
  const actionsEl = document.getElementById('deck-actions');
  const skipBtn = document.getElementById('deck-skip-btn');
  const yesBtn = document.getElementById('deck-yes-btn');
  const resetBtn = document.getElementById('deck-reset-btn');
  const noteEl = document.getElementById('deck-note');

  if (!stage || !topCard || !underCard || !doneEl) return;

  let index = 0;
  let added = 0;
  let animating = false;

  function renderDeck() {
    const remaining = PHOTOMATCH_CARDS.length - index;
    topCard.classList.remove('is-dragging');
    topCard.style.transform = '';
    topCard.style.opacity = '';

    if (remaining <= 0) {
      topCard.hidden = true;
      underCard.hidden = true;
      doneEl.hidden = false;
      if (actionsEl) actionsEl.hidden = true;
      if (skipBtn) skipBtn.disabled = true;
      if (yesBtn) yesBtn.disabled = true;
      if (doneSummary) {
        doneSummary.textContent = added
          ? `${added} night${added === 1 ? '' : 's'} added to your stubs.`
          : 'Nothing new added this time.';
      }
      if (noteEl) noteEl.textContent = 'Photos stay on your phone until you pick them.';
      return;
    }

    doneEl.hidden = true;
    topCard.hidden = false;
    if (actionsEl) actionsEl.hidden = false;
    if (skipBtn) skipBtn.disabled = false;
    if (yesBtn) yesBtn.disabled = false;

    const current = PHOTOMATCH_CARDS[index];
    paintSceneCanvas(topCanvas, current.scene, current.palette, 30 + index);
    if (topCount) topCount.textContent = current.count;
    if (topTitle) topTitle.textContent = current.title;
    if (topSub) topSub.textContent = current.sub;
    if (yesBtn) yesBtn.textContent = current.yesLabel;

    const next = PHOTOMATCH_CARDS[index + 1];
    if (next) {
      underCard.hidden = false;
      paintSceneCanvas(underCanvas, next.scene, next.palette, 31 + index);
      if (underCount) underCount.textContent = next.count;
      if (underTitle) underTitle.textContent = next.title;
      if (underSub) underSub.textContent = next.sub;
    } else {
      underCard.hidden = true;
    }

    if (noteEl) {
      noteEl.textContent = `Drag a card left or right, or use the buttons. ${remaining} sample night${remaining === 1 ? '' : 's'} left.`;
    }
  }

  function flingCard(direction) {
    if (animating || index >= PHOTOMATCH_CARDS.length) return;
    animating = true;

    const current = PHOTOMATCH_CARDS[index];
    const isYes = direction > 0;
    if (isYes) {
      added += 1;
      showToast(`Added ${current.title.replace(/^Did you (go to|see) |^Add these to |\?$/g, '')}`);
    } else {
      showToast('Skipped');
    }

    const advance = () => {
      index += 1;
      animating = false;
      renderDeck();
    };

    if (prefersReducedMotion()) {
      advance();
      return;
    }

    topCard.classList.remove('is-dragging');
    topCard.style.transform = `translateX(${direction * 130}%) rotate(${direction * 18}deg)`;
    topCard.style.opacity = '0';
    setTimeout(advance, 240);
  }

  let startX = 0;
  let dx = 0;
  let dragging = false;

  topCard.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || animating) return;
    startX = e.clientX;
    dx = 0;
    dragging = true;
    topCard.classList.add('is-dragging');
    try {
      topCard.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  });

  topCard.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    if (!prefersReducedMotion()) {
      topCard.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    }
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    topCard.classList.remove('is-dragging');
    if (Math.abs(dx) > 65) {
      flingCard(dx > 0 ? 1 : -1);
    } else {
      topCard.style.transform = '';
    }
  };

  topCard.addEventListener('pointerup', endDrag);
  topCard.addEventListener('pointercancel', endDrag);

  skipBtn?.addEventListener('click', () => flingCard(-1));
  yesBtn?.addEventListener('click', () => flingCard(1));
  resetBtn?.addEventListener('click', () => {
    index = 0;
    added = 0;
    renderDeck();
  });

  renderDeck();
})();

// ---------- Section 5: Share Card Builder & Foil Tilt ----------
(function initShareCard() {
  const card = document.getElementById('share-card');
  const content = document.getElementById('share-card-content');
  if (!card || !content) return;

  const state = {
    layout: 'glow',
    quote: true,
    friends: true,
    spot: true,
    count: true,
    shiny: true
  };

  function makeCanvas(scene, palette, seed, className = 'tile__bg') {
    const c = document.createElement('canvas');
    c.className = className;
    c.setAttribute('aria-hidden', 'true');
    paintSceneCanvas(c, scene, palette, seed);
    return c;
  }

  function makeChips() {
    const wrap = document.createElement('div');
    wrap.className = 'share-card__chips';

    if (state.quote) {
      const q = document.createElement('div');
      q.className = 'share-chip share-chip--hi';
      q.textContent = SHARE_CARD_DATA.quote;
      wrap.append(q);
    }

    if (state.friends) {
      const w = document.createElement('div');
      w.className = 'share-chip';
      const label = document.createElement('span');
      label.textContent = 'With';
      const avs = document.createElement('span');
      avs.className = 'avatars';
      avs.append(avatarEl('M'), avatarEl('T'), avatarEl('S'));
      w.append(label, avs);
      wrap.append(w);
    }

    if (state.spot) {
      const s = document.createElement('div');
      s.className = 'share-chip share-chip--deep';
      s.textContent = SHARE_CARD_DATA.spot;
      wrap.append(s);
    }

    if (state.count) {
      const cnt = document.createElement('div');
      cnt.className = 'share-chip share-chip--white';
      cnt.textContent = SHARE_CARD_DATA.count;
      wrap.append(cnt);
    }

    return wrap;
  }

  function makeFoot() {
    const foot = document.createElement('div');
    foot.className = 'share-card__foot';
    const meta = document.createElement('span');
    meta.textContent = SHARE_CARD_DATA.meta;
    const brand = document.createElement('span');
    brand.textContent = 'Afterstub';
    foot.append(meta, brand);
    return foot;
  }

  function renderCard() {
    card.dataset.layout = state.layout;
    card.classList.toggle('is-shiny', state.shiny);

    // Clear old full-bleed background if present
    card.querySelectorAll('.share-card__big-bg').forEach((el) => el.remove());

    const title = document.createElement('span');
    title.className = 'display share-card__title';
    title.textContent = SHARE_CARD_DATA.title;

    if (state.layout === 'glow') {
      const pic = document.createElement('div');
      pic.className = 'share-card__pic';
      pic.append(makeCanvas(SHARE_CARD_DATA.scenes[0], 'pink', 41), title);
      content.replaceChildren(pic, makeChips(), makeFoot());
    } else if (state.layout === 'board') {
      const grid = document.createElement('div');
      grid.className = 'share-card__board-grid';
      SHARE_CARD_DATA.scenes.forEach((sc, i) => {
        const cell = document.createElement('div');
        cell.className = 'share-card__board-cell';
        cell.append(makeCanvas(sc, i === 2 ? 'teal' : 'pink', 42 + i));
        grid.append(cell);
      });
      const band = document.createElement('div');
      band.className = 'share-card__title-band';
      band.append(title);
      content.replaceChildren(grid, band, makeChips(), makeFoot());
    } else if (state.layout === 'big') {
      const bg = document.createElement('div');
      bg.className = 'share-card__big-bg';
      bg.append(makeCanvas('pals', 'pink', 46));
      card.prepend(bg);

      const spacer = document.createElement('div');
      spacer.className = 'share-card__spacer';
      content.replaceChildren(title, spacer, makeChips(), makeFoot());
    } else {
      const stub = document.createElement('div');
      stub.className = 'stub-notch share-card__ticket';

      const art = document.createElement('div');
      art.className = 'share-card__ticket-art';
      art.append(makeCanvas('confetti', 'pink', 49));

      const head = document.createElement('div');
      head.className = 'share-card__ticket-head';
      head.append(title);

      const foot = document.createElement('div');
      foot.className = 'share-card__ticket-foot';
      const line = document.createElement('span');
      line.textContent = state.spot
        ? `${SHARE_CARD_DATA.meta} · ${SHARE_CARD_DATA.spot}`
        : SHARE_CARD_DATA.meta;
      foot.append(line);

      if (state.friends) {
        const row = document.createElement('div');
        row.className = 'share-card__foot';
        const avs = document.createElement('span');
        avs.className = 'avatars';
        avs.append(avatarEl('M'), avatarEl('T'), avatarEl('S'));
        row.append(avs);
        if (state.count) {
          const cLabel = document.createElement('span');
          cLabel.textContent = SHARE_CARD_DATA.count;
          row.append(cLabel);
        }
        foot.append(row);
      }

      if (state.quote) {
        const q = document.createElement('span');
        q.textContent = SHARE_CARD_DATA.quote;
        foot.append(q);
      }

      stub.append(art, head, foot);
      const brand = document.createElement('div');
      brand.className = 'share-card__foot';
      const s = document.createElement('span');
      const b = document.createElement('span');
      b.textContent = 'Afterstub';
      brand.append(s, b);
      content.replaceChildren(stub, brand);
    }
  }

  for (const btn of document.querySelectorAll('[data-card-layout]')) {
    btn.addEventListener('click', () => {
      state.layout = btn.dataset.cardLayout;
      for (const b of document.querySelectorAll('[data-card-layout]')) {
        b.setAttribute('aria-pressed', b.dataset.cardLayout === state.layout ? 'true' : 'false');
      }
      renderCard();
    });
  }

  for (const btn of document.querySelectorAll('[data-card-toggle]')) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.cardToggle;
      state[key] = !state[key];
      btn.setAttribute('aria-pressed', state[key] ? 'true' : 'false');
      renderCard();
    });
  }

  // Interactive Foil Tilt (instant follow while moving, smooth settle on leave)
  const applyTilt = (clientX, clientY) => {
    if (prefersReducedMotion()) return;
    const rect = card.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const rotY = (px - 0.5) * 22;
    const rotX = (0.5 - py) * 18;
    card.classList.add('is-tilting');
    card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    card.style.setProperty('--foil-x', `${Math.round(px * 100)}%`);
    card.style.setProperty('--foil-y', `${Math.round(py * 100)}%`);
    card.style.setProperty('--glare-x', `${Math.round(px * 100)}%`);
    card.style.setProperty('--glare-y', `${Math.round(py * 100)}%`);
  };

  const resetTilt = () => {
    card.classList.remove('is-tilting');
    card.style.transform = '';
    card.style.setProperty('--foil-x', '38%');
    card.style.setProperty('--foil-y', '38%');
    card.style.setProperty('--glare-x', '36%');
    card.style.setProperty('--glare-y', '28%');
  };

  card.addEventListener('pointerenter', (e) => applyTilt(e.clientX, e.clientY));
  card.addEventListener('pointermove', (e) => applyTilt(e.clientX, e.clientY));
  card.addEventListener('pointerleave', resetTilt);
  card.addEventListener('pointercancel', resetTilt);

  renderCard();
})();

// ---------- Initialize GSAP ScrollTrigger choreography ----------
initAnimations();
